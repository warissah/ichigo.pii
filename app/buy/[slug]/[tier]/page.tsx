import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getProducts } from "@/lib/catalog";
import { getUserId } from "@/lib/session";
import { startCheckout } from "@/app/actions/checkout";

export default async function Buy({ params, searchParams }: { params: { slug: string; tier: string }; searchParams: { error?: string } }) {
  const p = (await getProducts()).find((x) => x.slug === params.slug);
  const tier = params.tier;
  if (!p || (tier !== "prompt" && tier !== "tutorial" && tier !== "upgrade")) notFound();

  const userId = await getUserId();
  if (!userId) redirect(`/signup?next=${encodeURIComponent(`/buy/${p.slug}/${tier}`)}`);

  // Send people to the right option for what they already own.
  const owned = await sql`select tier from purchases where user_id = ${userId} and product_slug = ${p.slug} and not revoked`;
  const hasPrompt = owned.some((r) => r.tier === "prompt");
  if (owned.some((r) => r.tier === "tutorial")) redirect(`/product/${p.slug}`);
  if (tier === "prompt" && hasPrompt) redirect(`/product/${p.slug}`);
  if (tier === "tutorial" && hasPrompt) redirect(`/buy/${p.slug}/upgrade`);
  if (tier === "upgrade" && !hasPrompt) redirect(`/product/${p.slug}`);

  const price = tier === "prompt" ? p.promptPrice : tier === "upgrade" ? p.upgradePrice : p.tutorialPrice;
  const label = tier === "prompt" ? "Single Prompt" : tier === "upgrade" ? "Upgrade to Whole Tutorial" : "Whole Tutorial";
  return (
    <section className="max-w-xl mx-auto px-6 pt-10">
      <h1 className="font-display text-4xl font-bold">Checkout</h1>
      <div className="card mt-6 p-6">
        <p className="font-bold">{p.title}</p>
        <p className="text-sm">{label}</p>
        <p className="mt-4 text-2xl font-bold text-rose">${price}</p>
      </div>
      {searchParams.error && <p role="alert" className="mt-4 rounded-2xl bg-blush p-3 text-sm">{searchParams.error}</p>}
      <form action={startCheckout}>
        <input type="hidden" name="slug" value={p.slug} />
        <input type="hidden" name="tier" value={tier} />
        <button className="btn mt-6">Pay ${price}</button>
      </form>
      <p className="mt-2 text-sm">You&apos;ll pay on Stripe&apos;s secure page. We never see your card details.</p>
      <Link href={`/product/${p.slug}`} className="mt-6 inline-block text-sm underline">← Back to {p.title}</Link>
    </section>
  );
}
