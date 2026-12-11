import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import {
  buildNegotiationPrompt,
  NEGOTIATION_SCHEMA,
  normalizeDeal,
  pickPublishers,
  promoCode,
  publicPublisher,
} from "@/lib/negotiation.server";
import {
  buildLivePrompt,
  LIVE_BUDGET,
  LIVE_MAX_PRICE,
  LIVE_SCHEMA,
  normalizeLiveTurn,
} from "@/lib/live-agent.server";

const newRunId = () =>
  `run_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const money = (value) => {
  const amount = Number(value) || 0;
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
};

const TYPE_WORDS = {
  instagram: "Instagram",
  tiktok: "TikTok",
  newsletter: "Newsletter",
  podcast: "Podcast",
};

async function negotiateOne({ base44, publisher, request, run_id }) {
  const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: buildNegotiationPrompt({ publisher, request }),
    response_json_schema: NEGOTIATION_SCHEMA,
  });

  const result = normalizeDeal({ raw, publisher, request });

  const deal = await base44.entities.Deal.create({
    run_id,
    run_budget: request.budget,
    business_name: request.business_name,
    publisher: publisher.name,
    publisher_id: publisher.id,
    publisher_owner_id: publisher.created_by_id || null,
    messages: result.messages,
    final_price: result.final_price,
    cap: result.cap,
    status: result.status,
    reason: result.reason,
    promo_code: result.promo_code,
  });

  return { ...deal, outlet: publicPublisher(publisher) };
}

export const findWalkins = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      brief: z.string().trim().min(3).max(400),
      budget: z.number().positive().max(1000000),
      max_price: z.number().positive().max(1000),
      business_name: z.string().trim().min(1).max(120),
      neighborhood: z.string().trim().min(1).max(120),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    const page = await base44.asServiceRole.entities.Publisher.list({
      sort: "-audience_size",
      limit: 100,
    });
    const publishers = page.items ?? page;
    const picks = pickPublishers(publishers, data);

    const run_id = newRunId();
    const deals = await Promise.all(
      picks.map((publisher) => negotiateOne({ base44, publisher, request: data, run_id })),
    );

    return { run_id, budget: data.budget, deals };
  });

export const latestPlan = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();

    const latestPage = await base44.entities.Deal.list({ sort: "-created_date", limit: 1 });
    const latest = (latestPage.items ?? latestPage)[0];
    if (!latest?.run_id) return { run_id: null, budget: 0, deals: [] };

    const runPage = await base44.entities.Deal.filter(
      { run_id: latest.run_id },
      { sort: "created_date", limit: 10 },
    );
    const deals = runPage.items ?? runPage;

    const pubPage = await base44.asServiceRole.entities.Publisher.list({ limit: 100 });
    const byId = new Map((pubPage.items ?? pubPage).map((item) => [item.id, item]));

    return {
      run_id: latest.run_id,
      budget: Number(latest.run_budget) || 0,
      deals: deals.map((deal) => ({ ...deal, outlet: publicPublisher(byId.get(deal.publisher_id)) })),
    };
  });

export const liveTurn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      publisher_id: z.string().min(1).max(64),
      run_id: z.string().max(64).optional(),
      budget: z.number().positive().max(1000000).optional(),
      messages: z
        .array(
          z.object({
            sender: z.enum(["publisher", "agent"]),
            text: z.string().trim().min(1).max(600),
          }),
        )
        .min(1)
        .max(24),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const publisher = await base44.asServiceRole.entities.Publisher.get(data.publisher_id);
    const round = data.messages.filter((message) => message.sender === "publisher").length;

    const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: buildLivePrompt({ publisher, messages: data.messages, round }),
      response_json_schema: LIVE_SCHEMA,
    });

    const turn = normalizeLiveTurn({ raw, publisher });

    if (turn.stance !== "agreed") {
      return {
        reply: turn.reply,
        stance: turn.stance,
        outcome: turn.stance === "walked_away" ? { status: "walked_away" } : null,
        deal: null,
      };
    }

    // The app, not the model, decides whether the price is acceptable.
    if (turn.price > LIVE_MAX_PRICE) {
      return {
        reply: turn.reply,
        stance: "agreed",
        outcome: { status: "blocked", price: turn.price },
        deal: null,
      };
    }

    const thread = [...data.messages, { sender: "agent", text: turn.reply }].map((message) => ({
      sender: message.sender === "agent" ? "buyer" : "publisher",
      text: message.text,
    }));

    const deal = await base44.entities.Deal.create({
      run_id: data.run_id || newRunId(),
      run_budget: data.budget || LIVE_BUDGET,
      business_name: "Golden Hour Coffee",
      publisher: publisher.name,
      publisher_id: publisher.id,
      publisher_owner_id: publisher.created_by_id || null,
      messages: thread,
      final_price: turn.price,
      cap: turn.cap,
      status: "Approved",
      reason: `Live negotiation: ${money(turn.price)} per walk-in for up to ${turn.cap} walk-ins.`,
      promo_code: promoCode(publisher.name),
    });

    return {
      reply: turn.reply,
      stance: "agreed",
      outcome: {
        status: "approved",
        price: turn.price,
        cap: turn.cap,
        promo_code: deal.promo_code,
      },
      deal: { ...deal, outlet: publicPublisher(publisher) },
    };
  });

const CreatorProfileInput = z.object({
  name: z.string().trim().min(1).max(120),
  handle: z.string().trim().min(1).max(60),
  type: z.enum(["instagram", "tiktok", "newsletter", "podcast"]),
  audience_size: z.number().int().positive().max(100000000),
  neighborhood: z.string().trim().min(1).max(120),
  content_fee: z.number().min(0).max(1000000),
  asking_price: z.number().positive().max(1000),
  min_price: z.number().min(0).max(1000),
  max_cap: z.number().int().positive().max(100000),
});

async function ownedPublisher({ base44, userId }) {
  const page = await base44.entities.Publisher.filter(
    { created_by_id: userId, creator_signup: true },
    { sort: "-updated_date", limit: 1 },
  );
  return (page.items ?? page)[0] ?? null;
}

export const myPublisher = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(({ context }) =>
    ownedPublisher({ base44: context.getBase44(), userId: context.user.id }),
  );

export const saveCreatorProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(CreatorProfileInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const existing = await ownedPublisher({ base44, userId: context.user.id });

    const payload = {
      ...data,
      handle: data.handle.startsWith("@") ? data.handle : `@${data.handle}`,
      audience_description: `${TYPE_WORDS[data.type]} audience in ${data.neighborhood}`,
      creator_signup: true,
    };

    if (existing) return base44.entities.Publisher.update(existing.id, payload);
    return base44.entities.Publisher.create(payload);
  });

export const creatorInbox = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const publisher = await ownedPublisher({ base44, userId: context.user.id });
    if (!publisher) return { publisher: null, deals: [] };

    const page = await base44.entities.Deal.filter(
      { publisher_id: publisher.id },
      { sort: "-created_date", limit: 50 },
    );

    return { publisher, deals: page.items ?? page };
  });