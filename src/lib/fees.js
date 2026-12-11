// WalkIn keeps 10% of everything the business pays. The rest goes to the creator.
export const TAKE_RATE = 0.1;

export const round2 = (value) => Math.round((Number(value) || 0) * 100) / 100;

export const cash = (value) => {
  const amount = round2(value);
  return Number.isInteger(amount)
    ? `$${amount.toLocaleString("en-US")}`
    : `$${amount.toFixed(2)}`;
};

export const takeOf = (total) => round2(total * TAKE_RATE);

export const netOf = (total) => round2(total - takeOf(total));

// What the business owes for a deal with this many walk-ins. Never past the cap.
export const spendOf = (deal, walkIns = 0) => {
  const fee = Number(deal?.content_fee) || 0;
  const price = Number(deal?.final_price) || 0;
  const cap = Number(deal?.cap) || 0;
  const counted = Math.min(Math.max(0, Number(walkIns) || 0), cap);
  return round2(fee + counted * price);
};