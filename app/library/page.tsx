import Link from "next/link";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getUserId } from "@/lib/session";
import Downloads from "@/components/Downloads";
import { reconcileUserOrders } from "@/lib/fulfil";

export default async function Library({ searchParams }: { searchParams: { paid?: string } }) {
  const userId = await getUserId();
  if (!userId) redirect("/login?next=/library");
  await reconcileUserOrders(userId); // backup check in case a Stripe message was missed
  // Only rows this user owns (and that haven't been refunded) come back.
  const all = await sql`select p.slug, p.title, pu.tier, p.prompt_text, p.prompt_pdf_key, p.tutorial_pdf_key
    from purchases pu join products p on p.slug = pu.product_slug
    where pu.user_id = ${userId} and not pu.revoked order by pu.created_at desc`;
  // If they own the tutorial, don't also list the single prompt for the same video.
  const rows = all.filter((r) => r.tier === "tutorial" || !all.some((o) => o.slug === r.slug && o.tier === "tutorial"));

  return (
    <section className="max-w-3xl mx-auto px-6 pt-10">
      <h1 className="font-display text-4xl font-bold">My Library ♡</h1>
      {searchParams.paid && (
        <p role="status" className="mt-4 rounded-2xl bg-blush p-3 text-sm">
          Thank you! Your purchase shows up here once the payment is confirmed. If it&apos;s not here yet, refresh in a few seconds.
        </p>
      )}
      {rows.length === 0 ? (
        <p className="mt-6">You don&apos;t own anything yet. <Link href="/#videos" className="underline">Browse videos</Link></p>
      ) : (
        <ul className="mt-6 space-y-6">
          {rows.map((r) => (
            <li key={`${r.slug}${r.tier}`} className="card p-6">
              <p className="chip">{r.tier === "tutorial" ? "Whole Tutorial" : "Single Prompt"}</p>
              <h2 className="mt-2 font-display text-2xl font-bold"><Link href={`/product/${r.slug}`} className="hover:text-rose">{r.title}</Link></h2>
              <div className="mt-4">
                <Downloads slug={r.slug} tier={r.tier === "tutorial" ? "tutorial" : "prompt"} promptText={r.prompt_text} hasPromptPdf={!!r.prompt_pdf_key} hasTutorialPdf={!!r.tutorial_pdf_key} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
