const SENDER_LIMIT = 14;
const TEXT_LIMIT = 600;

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
    reason: { type: "string", description: "One or two sentences explaining the outcome." },
    promo_code: { type: "string", description: "Redemption code, or an empty string when rejected." },
  },
  required: ["messages", "final_price", "cap", "status", "reason", "promo_code"],
};

export function buildNegotiationPrompt({ publisher, request }) {
  const asking = Number(publisher.asking_price) || 0;
  const floor = Number(publisher.min_price) || 0;
  const maxCap = Number(publisher.max_cap) || 0;
  const target = Number(request.target_price) || 0;
  const wanted = Math.min(Number(request.cap) || 1, maxCap);

  return `You are the media buyer inside WalkIn, a tool that buys real walk-ins for neighborhood restaurants and cafés. You pay only for customers who redeem a code at the door, never for impressions.

THE BUSINESS YOU BUY FOR
- Name: ${request.business_name || "A neighborhood spot"}
- Kind of place: ${request.business_type || "restaurant or café"}
- Neighborhood: ${request.neighborhood || publisher.neighborhood}
- What they are promoting: ${request.offer || "a walk-in offer for new neighbors"}

THE PUBLISHER YOU ARE NEGOTIATING WITH
- Name: ${publisher.name}
- Type: ${publisher.type}
- Audience: ${publisher.audience_description}
- Audience size: ${publisher.audience_size}
- Neighborhood: ${publisher.neighborhood}
- Asking price per walk-in: $${asking.toFixed(2)}
- Their floor, never accept below: $${floor.toFixed(2)}
- Maximum walk-ins they can deliver: ${maxCap}

YOUR TERMS
- You will not pay more than $${target.toFixed(2)} per walk-in.
- You want ${wanted} walk-ins.

Write a realistic text thread between "buyer" (you: calm, specific, friendly, uses one concrete detail about their audience) and "publisher" (the outlet owner: proud of their audience, protective of reader trust, negotiates).
Rules:
- 6 to 10 messages, alternating, the buyer speaks first and last.
- Each message is under 45 words. No emoji.
- The publisher never accepts below their floor of $${floor.toFixed(2)}.
- The buyer never offers above $${target.toFixed(2)}.
- If $${target.toFixed(2)} is at least $${floor.toFixed(2)}, close the deal at a price between the floor and the buyer's target, as close to the target as the publisher will go. The agreed cap is ${wanted}.
- If $${target.toFixed(2)} is below $${floor.toFixed(2)}, the publisher politely declines and no deal happens.
- Mention the business's neighborhood and one specific thing about the outlet's audience.
- On an approved deal, invent a promo code in the format WALKIN-<3 letters from the publisher name>-<2 digits>. On a rejection, promo_code is an empty string.
- reason: one or two sentences in the buyer's voice explaining the outcome to the owner.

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

const generateCode = (publisherName) => {
  const suffix = Math.random().toString(36).slice(2, 4).toUpperCase().padEnd(2, "X");
  return `WALKIN-${initialsOf(publisherName)}-${suffix}`;
};

export function normalizeDeal({ raw, publisher, request }) {
  const asking = Number(publisher.asking_price) || 0;
  const floor = Number(publisher.min_price) || 0;
  const maxCap = Number(publisher.max_cap) || 0;
  const target = Number(request.target_price) || 0;
  const wanted = Math.min(Number(request.cap) || 1, maxCap);

  const messages = Array.isArray(raw?.messages)
    ? raw.messages
        .filter((message) => message && typeof message.text === "string" && message.text.trim())
        .slice(0, SENDER_LIMIT)
        .map((message) => ({
          sender: message.sender === "publisher" ? "publisher" : "buyer",
          text: message.text.trim().slice(0, TEXT_LIMIT),
        }))
    : [];

  const fallbackReason =
    target >= floor
      ? "The publisher held firm above your budget, so no placement was booked."
      : `Their floor of $${floor.toFixed(2)} per walk-in is above what you were willing to pay, so they passed.`;

  if (raw?.status !== "Approved" || target < floor || !messages.length) {
    return {
      messages,
      final_price: 0,
      cap: 0,
      status: "Rejected",
      reason: String(raw?.reason || fallbackReason).slice(0, 500),
      promo_code: "",
    };
  }

  const ceiling = Math.min(target, asking > 0 ? asking : target);
  const rawPrice = Number(raw?.final_price) || target;
  const finalPrice = Math.round(Math.min(Math.max(rawPrice, floor), ceiling) * 100) / 100;
  const rawCap = Math.round(Number(raw?.cap) || wanted);
  const cap = Math.max(1, Math.min(rawCap, wanted, maxCap));

  return {
    messages,
    final_price: finalPrice,
    cap,
    status: "Approved",
    reason: String(
      raw?.reason || `Closed at $${finalPrice.toFixed(2)} per walk-in for up to ${cap} neighbors.`,
    ).slice(0, 500),
    promo_code: cleanCode(raw?.promo_code) || generateCode(publisher.name),
  };
}