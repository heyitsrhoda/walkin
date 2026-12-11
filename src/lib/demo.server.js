// The public demo has no login: one business (Maya) and one creator (Rhoda) share it.
// Both identities are resolved on the server so no account is needed to negotiate.
export const DEMO_BUSINESS_ID = "demo-business";
export const DEMO_CREATOR_EMAIL = "rhodaannroby@gmail.com";

// One lookup per request: the Base44 client is created once per request.
const cache = new WeakMap();

async function creatorUser(base44) {
  const users = await base44.asServiceRole.entities.User.list();
  return users.find((user) => user.email?.toLowerCase() === DEMO_CREATOR_EMAIL) ?? null;
}

// { user, publisher }: the demo creator's account and the profile agents negotiate with.
export async function getDemoCreator(base44) {
  if (cache.has(base44)) return cache.get(base44);

  const pending = (async () => {
    const user = await creatorUser(base44);
    if (!user) return { user: null, publisher: null };

    const page = await base44.asServiceRole.entities.Publisher.filter(
      { created_by_id: user.id, creator_signup: true },
      { sort: "-updated_date", limit: 1 },
    );
    return { user, publisher: (page.items ?? page)[0] ?? null };
  })();

  cache.set(base44, pending);
  return pending;
}