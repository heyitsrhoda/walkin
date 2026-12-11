const SENDER_LIMIT = 14;
const TEXT_LIMIT = 600;
const MUST_INCLUDE = "@brooklynbitesback";

export const NEGOTIATION_SCHEMA = {
  type: "object",
  properties: {
    messages: {
      type: "array",
      description: "The negotiation thread, oldest message first, starting and ending with the buyer.",
      items: {
        type: "object",
        properties: {
          sender: { type: "string", enum: ["buyer", "publisher"] },
          text: { type: "string" },
        },
        required: ["sender", "text"],
      },
    },
    final_price: { type: "number", description: "Agreed price per walk-in. 0 when rejected." },
    cap: { type: "integer", description: "Agreed number of walk-ins. 0 when rejected." },
    status: { type: "string", enum: ["Approved", "Rejected"] },
    reason: { type: "string", description: "One short sentence explaining the outcome." },
    promo_code: { type: "string", description: "Always an empty string. The system assigns codes." },
  },
  required: ["messages", "final_price", "cap", "status", "reason", "promo_code"],
};

const money = (value) => {
  const amount = Number(value) || 0;
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
};

export const wantedCap = (publisher, request) => {
  const maxCap = Math.max(1, Math.round(Number(publisher.max_cap) || 1));
  const perWalkIn = Number(request.max_price) || 0;
  const affordable = perWalkIn > 0 ? Math.floor((Number(request.budget) || 0) / perWalkIn) : maxCap;
  return Math.max(1, Math.min(maxCap, affordable || maxCap));
};

export function pickPublishers(publishers, request) {
  const must = publishers.find(
    (publisher) => String(publisher.name || "").trim().toLowerCase() === MUST_INCLUDE,
  );
  const hood = String(request.neighborhood || "").trim().toLowerCase();
  const target = Number(request.max_price) || 0;

  const score = (publisher) => {
    const sameHood = String(publisher.neighborhood || "").trim().toLowerCase() === hood ? 2 : 0;
    const affordable = target > 0 && Number(publisher.asking_price) <= target ? 1 : 0;
    const signedUp = publisher.creator_signup ? 4 : 0;
    return signedUp + sameHood + affordable;
  };

  const ranked = publishers
    .filter((publisher) => publisher.id !== must?.id)
    .sort(
      (a, b) =>
        score(b) - score(a) || (Number(b.audience_size) || 0) - (Number(a.audience_size) || 0),
    )
    .slice(0, 2);

  return must ? [must, ...ranked] : ranked;
}

export function buildNegotiationPrompt({ publisher, request }) {
  const asking = Number(publisher.asking_price) || 0;
  const floor = Number(publisher.min_price) || 0;
  const target = Number(request.max_price) || 0;
  const wanted = wantedCap(publisher, request);

  return `You are the media buyer inside WalkIn. WalkIn buys real walk-ins for neighborhood restaurants and cafés: the business pays only for customers who redeem a code at the door, never for impressions.

THE BUSINESS YOU BUY FOR
- Name: ${request.business_name}
- Neighborhood: ${request.neighborhood}
- What is slow and what they want: ${request.brief}
- Kind of place: a neighborhood café

THE OUTLET AND THEIR AGENT
- Name: ${publisher.name}
- Type: ${publisher.type}
- Audience: ${publisher.audience_description}
- Audience size: ${publisher.audience_size}
- Neighborhood: ${publisher.neighborhood}
- Asking price per walk-in: $${asking.toFixed(2)}
- Their secret floor, never accept below: $${floor.toFixed(2)}
- Maximum walk-ins they can deliver: ${publisher.max_cap}

YOUR TERMS
- You will not pay more than $${target.toFixed(2)} per walk-in.
- You want ${wanted} walk-ins.

Write a realistic text thread between "buyer" (you: calm, specific, friendly, one concrete detail about their audience) and "publisher" (the outlet's agent: proud of the audience, protective of reader trust, negotiates hard).
Rules:
- 4 to 8 messages, alternating, the buyer speaks first and last.
- Each message is under 40 words. No emoji.
- The publisher never accepts below $${floor.toFixed(2)}.
- The buyer never offers above $${target.toFixed(2)}.
- If $${target.toFixed(2)} is at least $${floor.toFixed(2)}, close the deal between the floor and the buyer's limit, as close to the limit as the publisher will go, with a cap of ${wanted}.
- If $${target.toFixed(2)} is below $${floor.toFixed(2)}, the agent politely declines and no deal happens.
- Mention the business's neighborhood and one specific thing about the outlet's audience.
- reason: one sentence in the buyer's voice explaining the outcome to the owner.
- promo_code: always an empty string.

Return only the JSON object described by the schema.`;
}

const cleanCode = (value) =>
  String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 24);

const initialsOf = (name) =>
  String(name || "WLK")
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 3)
    .toUpperCase() || "WLK";

export const promoCode = (publisherName) => {
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X");
  return `WALKIN-${initialsOf(publisherName)}-${suffix}`;
};

export function normalizeDeal({ raw, publisher, request }) {
  const asking = Number(publisher.asking_price) || 0;
  const floor = Number(publisher.min_price) || 0;
  const target = Number(request.max_price) || 0;
  const wanted = wantedCap(publisher, request);

  const messages = Array.isArray(raw?.messages)
    ? raw.messages
        .filter((message) => message && typeof message.text === "string" && message.text.trim())
        .slice(0, SENDER_LIMIT)
        .map((message) => ({
          sender: message.sender === "publisher" ? "publisher" : "buyer",
          text: message.text.trim().slice(0, TEXT_LIMIT),
        }))
    : [];

  const rejectedReason =
    target < floor
      ? `No deal: they wouldn't go below ${money(floor)} per walk-in, above your ${money(target)} limit.`
      : `No deal: they held firm above your ${money(target)} limit.`;

  if (raw?.status !== "Approved" || target < floor || !messages.length) {
    return {
      messages,
      final_price: 0,
      cap: 0,
      status: "Rejected",
      reason: rejectedReason,
      promo_code: "",
    };
  }

  const ceiling = Math.min(target, asking > 0 ? asking : target);
  const rawPrice = Number(raw?.final_price) || target;
  const finalPrice = Math.round(Math.min(Math.max(rawPrice, floor), ceiling) * 100) / 100;
  const rawCap = Math.round(Number(raw?.cap) || wanted);
  const cap = Math.max(1, Math.min(rawCap, wanted));

  return {
    messages,
    final_price: finalPrice,
    cap,
    status: "Approved",
    reason: String(
      raw?.reason || `Closed at ${money(finalPrice)} per walk-in for up to ${cap} walk-ins.`,
    ).slice(0, 500),
    promo_code: cleanCode(raw?.promo_code) || promoCode(publisher.name),
  };
}

// What a business is allowed to see about an outlet: never the floor price.
export const publicPublisher = (publisher) =>
  publisher
    ? {
        id: publisher.id,
        name: publisher.name,
        handle: publisher.handle || "",
        type: publisher.type,
        audience_description: publisher.audience_description || "",
        audience_size: publisher.audience_size,
        neighborhood: publisher.neighborhood,
        asking_price: publisher.asking_price,
        max_cap: publisher.max_cap,
      }
    : null;