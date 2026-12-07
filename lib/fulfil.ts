import Stripe from "stripe";
import { sql } from "@/lib/db";

// Grants access for a PAID Checkout Session. Safe to run more than once.
export async function fulfilSession(s: Stripe.Checkout.Session): Promise<boolean> {
  const { order_id, user_id, slug, tier } = s.metadata || {};
  if (s.payment_status !== "paid" || !order_id || !user_id || !slug || !tier) return false;
  if (tier !== "prompt" && tier !== "tutorial") return false;
  // The amount Stripe took must match the amount we expected for this order.
  const o = await sql`select total_cents from orders where id = ${order_id} and user_id = ${user_id}`;
  if (o.length === 0 || o[0].total_cents !== s.amount_total) return false;

  const pi = typeof s.payment_intent === "string" ? s.payment_intent : null;
  await sql`update orders set status = 'paid', payment_intent = ${pi} where id = ${order_id}`;
  await sql`insert into purchases (order_id, user_id, product_slug, tier) values (${order_id}, ${user_id}, ${slug}, ${tier})
            on conflict (user_id, product_slug, tier) do update set revoked = false, order_id = ${order_id}`;
  return true;
}

// Backup for missed webhook messages: asks Stripe directly about this user's unfinished orders.
export async function reconcileUserOrders(userId: string) {
  if (!process.env.STRIPE_SECRET_KEY) return;
  const rows = await sql`select id, stripe_session_id from orders
    where user_id = ${userId} and stripe_session_id is not null
      and (status = 'pending' or (status = 'paid' and not exists (select 1 from purchases p where p.order_id = orders.id)))
    order by created_at desc limit 5`;
  if (rows.length === 0) return;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  for (const r of rows) {
    try {
      await fulfilSession(await stripe.checkout.sessions.retrieve(r.stripe_session_id as string));
    } catch {
      // ignore: we'll try again next time the library is opened
    }
  }
}
