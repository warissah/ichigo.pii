import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { saveProduct } from "@/app/actions/admin";
import VideoUpload from "@/components/VideoUpload";
import PdfUpload from "@/components/PdfUpload";

const input = "mt-1 w-full rounded-2xl border border-rose/30 bg-white px-4 py-3";

export default async function EditProduct({ params, searchParams }: { params: { slug: string }; searchParams: { error?: string } }) {
  await requireAdmin();
  const isNew = params.slug === "new";
  const categories = await sql`select slug, name from categories order by sort, name`;
  let p: Record<string, any> = { published: false, prompt_price_cents: 300, tutorial_price_cents: 800 };
  if (!isNew) {
    const rows = await sql`select p.*, c.slug as category_slug from products p left join categories c on c.id = p.category_id where p.slug = ${params.slug}`;
    if (rows.length === 0) notFound();
    p = rows[0];
  }
  return (
    <section className="max-w-2xl mx-auto px-6 pt-8">
      <Link href="/admin" className="text-sm underline">← Admin</Link>
      <h1 className="mt-2 font-display text-4xl font-bold">{isNew ? "Add video" : "Edit video"}</h1>
      {searchParams.error && <p role="alert" className="mt-4 rounded-2xl bg-blush p-3 text-sm">{searchParams.error}</p>}
      <form action={saveProduct} className="mt-6 space-y-5">
        <input type="hidden" name="original" value={isNew ? "" : params.slug} />
        <label className="block text-sm font-medium">Title
          <input name="title" required defaultValue={p.title ?? ""} className={input} /></label>
        {isNew && <label className="block text-sm font-medium">Slug (the web address, e.g. cozy-rain-cafe; can&apos;t be changed later)
          <input name="slug" required className={input} /></label>}
        <label className="block text-sm font-medium">Category
          <select name="category" required defaultValue={p.category_slug ?? ""} className={input}>
            <option value="" disabled>Choose…</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select></label>
        <label className="block text-sm font-medium">Short description (optional, shown on the video page)
          <textarea name="description" rows={2} defaultValue={p.description ?? ""} className={input} /></label>
        <VideoUpload name="preview_url" defaultValue={p.preview_url ?? ""} label="Preview video: choose an MP4 from your computer (everyone can watch it)" />
        <div className="grid grid-cols-2 gap-4">
          <label className="block text-sm font-medium">Single Prompt price ($)
            <input name="prompt_price" type="number" step="0.01" min="0.5" required defaultValue={(p.prompt_price_cents / 100).toFixed(2)} className={input} /></label>
          <label className="block text-sm font-medium">Whole Tutorial price ($)
            <input name="tutorial_price" type="number" step="0.01" min="0.5" required defaultValue={(p.tutorial_price_cents / 100).toFixed(2)} className={input} /></label>
        </div>
        <label className="block text-sm font-medium">Upgrade price ($): what someone who already owns the Single Prompt pays to get the Whole Tutorial (leave blank to use Tutorial price minus Prompt price)
          <input name="upgrade_price" type="number" step="0.01" min="0.5" defaultValue={p.upgrade_price_cents ? (p.upgrade_price_cents / 100).toFixed(2) : ""} className={input} /></label>
        <PdfUpload name="prompt_pdf_key" defaultValue={p.prompt_pdf_key ?? ""} label="Prompt PDF (buyers of the prompt AND the tutorial get this)" />
        <PdfUpload name="tutorial_pdf_key" defaultValue={p.tutorial_pdf_key ?? ""} label="Tutorial PDF (only buyers of the whole tutorial get this)" />
        <label className="block text-sm font-medium">Prompt text (optional: adds a Copy button for buyers)
          <textarea name="prompt_text" rows={4} defaultValue={p.prompt_text ?? ""} className={input} /></label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="published" defaultChecked={!!p.published} /> Published (visible on the site)</label>
        <button className="btn">Save</button>
      </form>
    </section>
  );
}
