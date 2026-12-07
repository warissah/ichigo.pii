import Stripe from "stripe";
import { sql } from "@/lib/db";
import { fulfilSession } from "@/lib/fulfil";

export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY, secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) return new Response("Not configured", { status: 500 });
  const stripe = new Stripe(key);

  // Check the message really came from Stripe (signature), using the raw body.
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, req.headers.get("stripe-signature") || "", secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  // Stripe can send the same event twice. If we already handled it, stop.
  const seen = await sql`select 1 from stripe_events where id = ${event.id}`;
  if (seen.length > 0) return new Response("ok");

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    await fulfilSession(event.data.object as Stripe.Checkout.Session);
  } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
    const s = event.data.object as Stripe.Checkout.Session;
    const status = event.type === "checkout.session.expired" ? "expired" : "failed";
    await sql`update orders set status = ${status} where stripe_session_id = ${s.id} and status = 'pending'`;
  } else if (event.type === "charge.refunded") {
    const c = event.data.object as Stripe.Charge;
    const pi = typeof c.payment_intent === "string" ? c.payment_intent : null;
    if (c.refunded && pi) { // fully refunded: take access away
      await sql`update orders set status = 'refunded' where payment_intent = ${pi}`;
      await sql`update purchases set revoked = true where order_id in (select id from orders where payment_intent = ${pi})`;
    }
  }

  await sql`insert into stripe_events (id) values (${event.id}) on conflict do nothing`;
  return new Response("ok");
}
