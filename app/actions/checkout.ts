"use server";
import { redirect } from "next/navigation";
import Stripe from "stripe";
import { sql } from "@/lib/db";
import { getUserId } from "@/lib/session";
import { getProducts } from "@/lib/catalog";

export async function startCheckout(form: FormData) {
  const slug = String(form.get("slug"));
  const raw = String(form.get("tier"));
  const tier = raw === "tutorial" ? "tutorial" : raw === "upgrade" ? "upgrade" : "prompt";
  const here = `/buy/${slug}/${tier}`;
  const p = (await getProducts()).find((x) => x.slug === slug);
  if (!p) redirect("/");

  const userId = await getUserId();
  if (!userId) redirect(`/signup?next=${encodeURIComponent(here)}`);
  if (!process.env.STRIPE_SECRET_KEY) redirect(`${here}?error=${encodeURIComponent("Payments are not set up yet.")}`);

  // The rules are enforced here on the server, so the browser can't skip them.
  const owned = await sql`select tier from purchases where user_id = ${userId} and product_slug = ${slug} and not revoked`;
  const hasPrompt = owned.some((r) => r.tier === "prompt");
  const hasTutorial = owned.some((r) => r.tier === "tutorial");
  if (hasTutorial) redirect(`/product/${slug}`);                       // already owns everything
  if (tier === "prompt" && hasPrompt) redirect(`/product/${slug}`);    // already owns the prompt
  if (tier === "tutorial" && hasPrompt) redirect(`/buy/${slug}/upgrade`); // prompt owners use the upgrade price
  if (tier === "upgrade" && !hasPrompt) redirect(`/product/${slug}`); // the upgrade price needs the prompt first

  const dollars = tier === "prompt" ? p.promptPrice : tier === "upgrade" ? p.upgradePrice : p.tutorialPrice;
  const cents = Math.round(dollars * 100);
  const grants = tier === "prompt" ? "prompt" : "tutorial"; // an upgrade grants the tutorial
  const label = tier === "prompt" ? "Single Prompt" : tier === "upgrade" ? "Upgrade to Whole Tutorial" : "Whole Tutorial";

  const order = await sql`insert into orders (user_id, total_cents) values (${userId}, ${cents}) returning id`;
  const orderId = order[0].id as string;

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const site = process.env.SITE_URL || "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: cents, product_data: { name: `${p.title} - ${label}` } } }],
    client_reference_id: orderId,
    metadata: { order_id: orderId, user_id: userId, slug, tier: grants },
    success_url: `${site}/library?paid=1`,
    cancel_url: `${site}/product/${slug}`,
  });
  await sql`update orders set stripe_session_id = ${session.id} where id = ${orderId}`;
  redirect(session.url!);
}
