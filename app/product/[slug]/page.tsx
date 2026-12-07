import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { getUserId } from "@/lib/session";
import { getProducts } from "@/lib/catalog";
import Downloads from "@/components/Downloads";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const products = await getProducts();
  const p = products.find((x) => x.slug === params.slug);
  if (!p) notFound();

  // What does the logged-in visitor already own? (Checked on the server.)
  const userId = await getUserId();
  let owned: "none" | "prompt" | "tutorial" = "none";
  if (userId) {
    const rows = await sql`select tier from purchases where user_id = ${userId} and product_slug = ${p.slug} and not revoked`;
    owned = rows.some((r) => r.tier === "tutorial") ? "tutorial" : rows.length > 0 ? "prompt" : "none";
  }
  // Private details are only fetched if they own it.
  const files = owned === "none" ? null : (await sql`select prompt_text, prompt_pdf_key, tutorial_pdf_key from products where slug = ${p.slug}`)[0];

  const offers = owned === "none"
    ? [
        { key: "prompt", name: "Single Prompt", price: p.promptPrice, gets: ["The exact prompt for this video", "1 PDF, instant download"] },
        { key: "tutorial", name: "Whole Tutorial", price: p.tutorialPrice, gets: ["The prompt PDF", "The full step-by-step tutorial PDF", "2 PDFs, instant download"] },
      ]
    : owned === "prompt"
      ? [{ key: "upgrade", name: "Upgrade to Whole Tutorial", price: p.upgradePrice, gets: ["The full step-by-step tutorial PDF", "Your prompt is already included"] }]
      : [];

  return (
    <section className="max-w-5xl mx-auto px-6 pt-10">
      <Link href="/#videos" className="text-sm underline">← All videos</Link>
      <div className="mt-4 grid gap-10 md:grid-cols-2">
        {p.previewUrl ? (
          <video src={p.previewUrl} controls playsInline preload="metadata" className="card aspect-[9/16] max-h-[34rem] w-full bg-black object-contain" />
        ) : (
          <div className="card grid aspect-[9/16] max-h-[34rem] place-items-center bg-blush text-sm font-bold">♡ Preview video coming soon</div>
        )}
        <div>
          <h1 className="font-display text-4xl font-bold">{p.title}</h1>
          {p.description && <p className="mt-3">{p.description}</p>}

          {owned !== "none" && (
            <p role="status" className="mt-5 rounded-2xl bg-blush p-3 text-sm font-bold">✓ You own the {owned === "tutorial" ? "Whole Tutorial" : "Single Prompt"}</p>
          )}
          {files && owned !== "none" && (
            <div className="mt-5">
              <Downloads slug={p.slug} tier={owned} promptText={files.prompt_text} hasPromptPdf={!!files.prompt_pdf_key} hasTutorialPdf={!!files.tutorial_pdf_key} />
            </div>
          )}
          <div className="mt-6 space-y-5">
            {offers.map((t) => (
              <div key={t.key} className="card p-5">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-display text-xl font-bold">{t.name}</h2>
                  <span className="text-2xl font-bold text-rose">${t.price}</span>
                </div>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{t.gets.map((g) => <li key={g}>{g}</li>)}</ul>
                <Link href={`/buy/${p.slug}/${t.key}`} className="btn mt-4">{t.key === "upgrade" ? "Upgrade" : "Buy"} ${t.price}</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
