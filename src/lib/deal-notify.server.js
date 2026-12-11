import { DEMO_BUSINESS_ID, getDemoCreator } from "@/lib/demo.server";

export const APP_URL = "https://walk-in-growth.base44.app";

const money = (value) => {
  const amount = Number(value) || 0;
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
};

const firstName = (name, fallback) =>
  String(name || "").trim().split(/\s+/)[0] || fallback;

// The summary both sides get: business, creator, content fee, price per walk-in, cap, perk, max total.
export function dealSummary(deal) {
  return [
    `Business: ${deal.business_name || "Golden Hour Coffee"}`,
    `Creator: ${deal.publisher}`,
    `Content fee: ${money(deal.content_fee)}`,
    `Price per walk-in: ${money(deal.final_price)}`,
    `Cap: ${deal.cap} walk-ins`,
    `Perk: ${deal.perk || "A perk at the door"}`,
    `Max total cost: ${money(deal.max_total)}`,
  ].join(" · ");
}

const notify = (base44, payload) =>
  base44.asServiceRole.entities.Notification.create(payload);

async function emailDeal({ base44, deal, user, side }) {
  if (!user?.email) return;
  const reviewUrl = side === "creator" ? `${APP_URL}/creator/inbox` : `${APP_URL}/`;
  const link = `${reviewUrl}?deal=${deal.id}`;
  try {
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      template_name: "DealApproval",
      category: "transactional",
      variables: {
        first_name: firstName(user.full_name, side === "creator" ? "there" : "Maya"),
        role_line:
          side === "creator" ? "You're the creator on this deal." : "You're the business on this deal.",
        business_name: deal.business_name || "Golden Hour Coffee",
        creator_name: deal.publisher,
        content_fee: money(deal.content_fee),
        price_per_walkin: money(deal.final_price),
        cap: `${deal.cap}`,
        perk: deal.perk || "A perk at the door",
        max_total: money(deal.max_total),
        review_url: link,
        approve_url: link,
        decline_url: link,
      },
    });
  } catch {
    // Email is best effort; the in-app notification is the record.
  }
}

export async function notifyPendingDeals({ base44, deals }) {
  const pending = deals.filter((deal) => deal.status === "Waiting for approval");
  if (!pending.length) return;

  const { user: creatorUser } = await getDemoCreator(base44);

  await Promise.all(
    pending.map(async (deal) => {
      // Maya's bell always hears about a new offer.
      await notify(base44, {
        recipient_id: DEMO_BUSINESS_ID,
        deal_id: deal.id,
        kind: "deal_offer",
        title: `Deal ready: ${deal.publisher}`,
        body: dealSummary(deal),
        read: false,
      });

      // A seeded demo publisher has no real creator: no notification and no approval email.
      if (deal.creator_auto_approved || !creatorUser) return;

      await notify(base44, {
        recipient_id: creatorUser.id,
        deal_id: deal.id,
        kind: "deal_offer",
        title: `Deal ready: ${deal.publisher}`,
        body: dealSummary(deal),
        read: false,
      });
      await emailDeal({ base44, deal, user: creatorUser, side: "creator" });
    }),
  );
}

export async function notifyOutcome({ base44, deal, actorSide }) {
  const active = deal.status === "Active";
  const { user: creatorUser } = await getDemoCreator(base44);

  const recipients = [
    { id: DEMO_BUSINESS_ID, side: "business" },
    { id: deal.creator_auto_approved ? null : creatorUser?.id, side: "creator" },
  ].filter((target) => target.id && target.side !== actorSide);

  await Promise.all(
    recipients.map((target) =>
      notify(base44, {
        recipient_id: target.id,
        deal_id: deal.id,
        kind: active ? "deal_active" : "deal_declined",
        title: active ? `Deal active: ${deal.publisher}` : `Deal declined: ${deal.publisher}`,
        body: active
          ? `Both sides approved. ${dealSummary(deal)}`
          : `One side declined, so this deal is off. ${dealSummary(deal)}`,
        read: false,
      }),
    ),
  );
}