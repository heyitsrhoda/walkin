import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import {
  buildNegotiationPrompt,
  NEGOTIATION_SCHEMA,
  normalizeDeal,
  pickPublishers,
} from "@/lib/negotiation.server";

const newRunId = () =>
  `run_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

async function negotiateOne({ base44, publisher, request, run_id }) {
  const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: buildNegotiationPrompt({ publisher, request }),
    response_json_schema: NEGOTIATION_SCHEMA,
  });

  const result = normalizeDeal({ raw, publisher, request });

  const deal = await base44.entities.Deal.create({
    run_id,
    run_budget: request.budget,
    publisher: publisher.name,
    publisher_id: publisher.id,
    messages: result.messages,
    final_price: result.final_price,
    cap: result.cap,
    status: result.status,
    reason: result.reason,
    promo_code: result.promo_code,
  });

  return { ...deal, outlet: publisher };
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

    const pubPage = await base44.entities.Publisher.list({ limit: 100 });
    const byId = new Map((pubPage.items ?? pubPage).map((item) => [item.id, item]));

    return {
      run_id: latest.run_id,
      budget: Number(latest.run_budget) || 0,
      deals: deals.map((deal) => ({ ...deal, outlet: byId.get(deal.publisher_id) ?? null })),
    };
  });