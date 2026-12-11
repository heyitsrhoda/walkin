import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DEMO_BUSINESS_ID, getDemoCreator } from "@/lib/demo.server";
import {
  buildNegotiationPrompt,
  DEFAULT_PERK,
  NEGOTIATION_SCHEMA,
  normalizeDeal,
  pickPublishers,
  promoCode,
  publicPublisher,
} from "@/lib/negotiation.server";
import { notifyOutcome, notifyPendingDeals } from "@/lib/deal-notify.server";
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

  // A seeded demo profile has no real creator behind it: nobody to email, nothing to approve.
  const demo = !publisher.creator_signup;

  const deal = await base44.asServiceRole.entities.Deal.create({
    run_id,
    run_budget: request.budget,
    business_name: request.business_name,
    publisher: publisher.name,
    publisher_id: publisher.id,
    publisher_owner_id: demo ? null : publisher.created_by_id || null,
    creator_auto_approved: demo,
    creator_approved: demo,
    messages: result.messages,
    content_fee: result.content_fee,
    final_price: result.final_price,
    cap: result.cap,
    max_total: result.max_total,
    perk: result.perk,
    status: result.status,
    reason: result.reason,
    promo_code: result.promo_code,
  });

  return { ...deal, outlet: publicPublisher(publisher) };
}

export const findWalkins = createServerFn({ method: "POST" })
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
    if (!picks.length) return { run_id, budget: data.budget, deals: [] };

    // One outlet's call failing must never blank the whole demo: keep the answers that came back.
    const settled = await Promise.allSettled(
      picks.map((publisher) => negotiateOne({ base44, publisher, request: data, run_id })),
    );
    const deals = settled
      .filter((result) => result.status === "fulfilled")
      .map((result) => result.value);

    if (!deals.length) {
      const failure = settled.find((result) => result.status === "rejected");
      throw Object.assign(new Error(failure?.reason?.message || "No deals came back"), {
        status: 502,
      });
    }

    // Both sides hear about every deal that passed the guardrails. A bell that fails is not a failed call.
    try {
      await notifyPendingDeals({ base44, deals });
    } catch {
      // The deals themselves are the demo.
    }

    return { run_id, budget: data.budget, deals };
  });

export const latestPlan = createServerFn({ method: "GET" }).handler(async ({ context }) => {
    const base44 = context.getBase44();

    const latestPage = await base44.asServiceRole.entities.Deal.list({
      sort: "-created_date",
      limit: 1,
    });
    const latest = (latestPage.items ?? latestPage)[0];
    if (!latest?.run_id) return { run_id: null, budget: 0, deals: [] };

    const runPage = await base44.asServiceRole.entities.Deal.filter(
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

    // The app, not the model, decides whether the deal is acceptable.
    const price = turn.price;
    const contentFee = turn.content_fee;
    const cap = turn.cap;
    const total = Math.round((contentFee + price * cap) * 100) / 100;

    const blocked = (reason) => ({
      reply: turn.reply,
      stance: "agreed",
      outcome: { status: "blocked", price, content_fee: contentFee, cap, reason },
      deal: null,
    });

    if (price > LIVE_MAX_PRICE) {
      return blocked(`$${price.toFixed(2)} per walk-in is above Maya's $${LIVE_MAX_PRICE} limit.`);
    }
    if (cap < 1) return blocked("No walk-ins were agreed.");
    if (total > LIVE_BUDGET) {
      return blocked(
        `$${total.toLocaleString("en-US")} total is over Maya's $${LIVE_BUDGET.toLocaleString("en-US")} budget.`,
      );
    }

    const thread = [...data.messages, { sender: "agent", text: turn.reply }].map((message) => ({
      sender: message.sender === "agent" ? "buyer" : "publisher",
      text: message.text,
    }));

    const deal = await base44.asServiceRole.entities.Deal.create({
      run_id: data.run_id || newRunId(),
      run_budget: data.budget || LIVE_BUDGET,
      business_name: "Golden Hour Coffee",
      publisher: publisher.name,
      publisher_id: publisher.id,
      publisher_owner_id: publisher.creator_signup ? publisher.created_by_id || null : null,
      creator_auto_approved: !publisher.creator_signup,
      messages: thread,
      content_fee: contentFee,
      final_price: price,
      cap,
      max_total: total,
      perk: DEFAULT_PERK,
      status: "Waiting for approval",
      creator_approved: true,
      reason: `Live negotiation: ${money(price)} per walk-in for up to ${cap} walk-ins, plus a ${money(contentFee)} content fee.`,
      promo_code: "",
    });

    return {
      reply: turn.reply,
      stance: "agreed",
      outcome: {
        status: "approved",
        price,
        cap,
        content_fee: contentFee,
        max_total: deal.max_total,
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

export const myPublisher = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const { publisher } = await getDemoCreator(context.getBase44());
  return publisher;
});

export const saveCreatorProfile = createServerFn({ method: "POST" })
  .validator(CreatorProfileInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const { user, publisher: existing } = await getDemoCreator(base44);

    const payload = {
      ...data,
      handle: data.handle.startsWith("@") ? data.handle : `@${data.handle}`,
      audience_description: `${TYPE_WORDS[data.type]} audience in ${data.neighborhood}`,
      creator_signup: true,
    };

    if (existing) return base44.asServiceRole.entities.Publisher.update(existing.id, payload);
    return base44.asServiceRole.entities.Publisher.create({ ...payload, created_by_id: user?.id });
  });

export const creatorInbox = createServerFn({ method: "GET" }).handler(async ({ context }) => {
    const base44 = context.getBase44();
    const { publisher } = await getDemoCreator(base44);
    if (!publisher) return { publisher: null, deals: [] };

    const page = await base44.asServiceRole.entities.Deal.filter(
      { publisher_id: publisher.id },
      { sort: "-created_date", limit: 50 },
    );

    return { publisher, deals: page.items ?? page };
  });

// Both sides approve or decline. The app, not the model, decides the status.
export const decideDeal = createServerFn({ method: "POST" })
  .validator(
    z.object({
      deal_id: z.string().min(1).max(64),
      decision: z.enum(["approve", "decline"]),
      view: z.enum(["business", "creator"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const deal = await base44.asServiceRole.entities.Deal.get(data.deal_id);

    // No login in the demo: the side the visitor switched to decides for that side.
    const asBusiness = data.view === "business";
    if (!asBusiness) {
      const { user } = await getDemoCreator(base44);
      if (deal.publisher_owner_id && deal.publisher_owner_id !== user?.id) {
        throw Object.assign(new Error("This deal isn't yours to decide."), { status: 403 });
      }
    }

    if (deal.status !== "Waiting for approval") return deal;

    const approved = data.decision === "approve";
    const patch = asBusiness
      ? { business_approved: approved }
      : { creator_approved: approved };

    const businessOk = patch.business_approved ?? deal.business_approved;
    const creatorOk = patch.creator_approved ?? deal.creator_approved;

    let status = "Waiting for approval";
    if (businessOk === false || creatorOk === false) status = "Declined";
    else if (businessOk === true && creatorOk === true) status = "Active";

    const update = { ...patch, status };
    if (status === "Active" && !deal.promo_code) update.promo_code = promoCode(deal.publisher);
    if (status === "Declined") {
      update.reason = `${approved ? "The other side declined" : "You declined"} this deal. ${deal.reason || ""}`
        .trim()
        .slice(0, 500);
    }

    const updated = await base44.asServiceRole.entities.Deal.update(deal.id, update);
    if (status !== "Waiting for approval") {
      await notifyOutcome({ base44, deal: updated, actorSide: data.view });
    }

    return updated;
  });

const normalizeCode = (value) =>
  String(value || "")
    .trim()
    .toUpperCase()
    .slice(0, 32);

// What a code holder (or the redeem page) may see about a deal.
const publicDeal = (deal) => ({
  id: deal.id,
  business_name: deal.business_name || "Golden Hour Coffee",
  publisher: deal.publisher,
  perk: deal.perk || "",
  content_fee: Number(deal.content_fee) || 0,
  final_price: Number(deal.final_price) || 0,
  cap: Math.max(0, Math.round(Number(deal.cap) || 0)),
  promo_code: deal.promo_code || "",
  status: deal.status,
});

async function dealByCode({ base44, code }) {
  if (!code) return null;
  const page = await base44.asServiceRole.entities.Deal.filter(
    { promo_code: code },
    { limit: 1 },
  );
  return (page.items ?? page)[0] ?? null;
}

const walkInCount = (base44, dealId) =>
  base44.asServiceRole.entities.WalkIn.count({ deal_id: dealId });

// Public: the redeem page a customer opens from the QR code.
export const redeemInfo = createServerFn({ method: "GET" })
  .validator(z.object({ code: z.string().trim().min(1).max(32) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const deal = await dealByCode({ base44, code: normalizeCode(data.code) });
    if (!deal) return { status: "not_found", deal: null, walk_ins: 0, cap: 0 };

    return {
      status: deal.status === "Active" ? "ok" : "inactive",
      deal: publicDeal(deal),
      walk_ins: await walkInCount(base44, deal.id),
      cap: publicDeal(deal).cap,
    };
  });

// Two taps on the same code can't count twice: one confirmation per code every 10 seconds.
const CONFIRM_COOLDOWN_MS = 10_000;

// Business side only: the app decides who may confirm a visit and what the cap is.
export const redeemWalkIn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      code: z.string().trim().min(1).max(32),
      view: z.enum(["business", "creator"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const deal = await dealByCode({ base44, code: normalizeCode(data.code) });
    if (!deal) return { status: "not_found", deal: null, walk_ins: 0, cap: 0 };

    const info = publicDeal(deal);

    // Only the business side can confirm a visit; the creator and customers can't.
    if (data.view !== "business") {
      return {
        status: "forbidden",
        message: `Only ${info.business_name} staff can confirm walk-ins.`,
        deal: info,
        walk_ins: 0,
        cap: info.cap,
      };
    }

    const walk_ins = await walkInCount(base44, deal.id);

    if (deal.status !== "Active") return { status: "inactive", deal: info, walk_ins, cap: info.cap };
    if (walk_ins >= info.cap) return { status: "cap_reached", deal: info, walk_ins, cap: info.cap };

    const lastPage = await base44.asServiceRole.entities.WalkIn.filter(
      { deal_id: deal.id },
      { sort: "-created_date", limit: 1 },
    );
    const last = (lastPage.items ?? lastPage)[0];
    if (last && Date.now() - new Date(last.created_date).getTime() < CONFIRM_COOLDOWN_MS) {
      return { status: "cooldown", deal: info, walk_ins, cap: info.cap };
    }

    await base44.asServiceRole.entities.WalkIn.create({
      deal_id: deal.id,
      promo_code: info.promo_code,
      business: info.business_name,
      business_user_id: DEMO_BUSINESS_ID,
      creator: info.publisher,
      creator_user_id: deal.publisher_owner_id || "",
      amount: info.final_price,
    });

    return { status: "ok", deal: info, walk_ins: walk_ins + 1, cap: info.cap };
  });

// The shared ledger: both sides of one deal read the same rows.
export const dealLedger = createServerFn({ method: "GET" })
  .validator(z.object({ deal_id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const deal = await base44.asServiceRole.entities.Deal.get(data.deal_id);

    const page = await base44.asServiceRole.entities.WalkIn.filter(
      { deal_id: deal.id },
      { sort: "-created_date", limit: 500 },
    );

    return { deal: publicDeal(deal), walk_ins: page.items ?? page };
  });

// Demo housekeeping: clears deals, notifications and the walk-in ledger. Users and publishers stay.
export const resetDemo = createServerFn({ method: "POST" }).handler(async ({ context }) => {
    const base44 = context.getBase44().asServiceRole;
    const [deals, notifications, walkIns] = await Promise.all([
      base44.entities.Deal.deleteMany({}),
      base44.entities.Notification.deleteMany({}),
      base44.entities.WalkIn.deleteMany({}),
    ]);

    return {
      deals: deals?.deleted ?? 0,
      notifications: notifications?.deleted ?? 0,
      walk_ins: walkIns?.deleted ?? 0,
    };
  });

// One creator for a judge to play in the live demo. Never returns the private floor.
export const judgeCreator = createServerFn({ method: "GET" }).handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .asServiceRole.entities.Publisher.list({ sort: "-audience_size", limit: 50 });
    const publishers = page.items ?? page;
    return publicPublisher(publishers.find((item) => item.handle) ?? publishers[0] ?? null);
  });

// The bell reads the current side's notifications, whichever view the device is on.
export const demoNotifications = createServerFn({ method: "POST" })
  .validator(z.object({ view: z.enum(["business", "creator"]) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const recipient =
      data.view === "creator"
        ? (await getDemoCreator(base44)).user?.id
        : DEMO_BUSINESS_ID;
    if (!recipient) return [];

    const page = await base44.asServiceRole.entities.Notification.filter(
      { recipient_id: recipient },
      { sort: "-created_date", limit: 12 },
    );
    return page.items ?? page;
  });

export const markNotificationsRead = createServerFn({ method: "POST" })
  .validator(z.object({ ids: z.array(z.string().min(1).max(64)).max(50) }))
  .handler(async ({ data, context }) => {
    if (!data.ids.length) return { updated: 0 };
    const result = await context
      .getBase44()
      .asServiceRole.entities.Notification.updateMany(
        { id: { $in: data.ids } },
        { $set: { read: true } },
      );
    return { updated: result?.updated ?? 0 };
  });