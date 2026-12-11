import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { buildNegotiationPrompt, NEGOTIATION_SCHEMA, normalizeDeal } from "@/lib/negotiation.server";

export const negotiateDeal = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      publisher_id: z.string().min(1).max(64),
      target_price: z.number().positive().max(1000),
      cap: z.number().int().min(1).max(1000),
      business_name: z.string().trim().min(1).max(120),
      business_type: z.string().trim().max(60).default("Café"),
      offer: z.string().trim().min(1).max(400),
      neighborhood: z.string().trim().max(120).default("Park Slope"),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    const publisher = await base44.asServiceRole.entities.Publisher.get(data.publisher_id);

    const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: buildNegotiationPrompt({ publisher, request: data }),
      response_json_schema: NEGOTIATION_SCHEMA,
    });

    const result = normalizeDeal({ raw, publisher, request: data });

    return await base44.entities.Deal.create({
      publisher: publisher.name,
      publisher_id: publisher.id,
      messages: result.messages,
      final_price: result.final_price,
      cap: result.cap,
      status: result.status,
      reason: result.reason,
      promo_code: result.promo_code,
    });
  });