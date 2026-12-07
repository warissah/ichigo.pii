import Link from "next/link";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { addCategory, setCategoryPreview } from "@/app/actions/admin";
import VideoUpload from "@/components/VideoUpload";

const input = "mt-1 w-full rounded-2xl border border-rose/30 bg-white px-4 py-3";

export default async function AdminCategories({ searchParams }: { searchParams: { error?: string } }) {
  await requireAdmin();
  const cats = await sql`select slug, name, coming_soon, preview_url from categories order by sort, name`;
  return (
    <section className="max-w-2xl mx-auto px-6 pt-8">
      <Link href="/admin" className="text-sm underline">← Admin</Link>
      <h1 className="mt-2 font-display text-4xl font-bold">Categories</h1>
      {searchParams.error && <p role="alert" className="mt-4 rounded-2xl bg-blush p-3 text-sm">{searchParams.error}</p>}
      <p className="mt-3 text-sm">Choose a video for each category. It plays on that category's homepage row. After the upload finishes, click Save.</p>
      <ul className="mt-4 space-y-3">
        {cats.map((c) => (
          <li key={c.slug} className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="font-bold">{c.name} <span className="text-sm font-normal">({c.slug}){c.coming_soon ? " · coming soon" : ""}</span></p>
            <form action={setCategoryPreview} className="mt-2 space-y-2">
              <input type="hidden" name="slug" value={c.slug} />
              <VideoUpload name="preview_url" defaultValue={c.preview_url ?? ""} label={`Preview video for ${c.name}`} />
              <button className="btn !px-4 !py-2 text-sm">Save</button>
            </form>
          </li>
        ))}
      </ul>
      <h2 className="mt-8 font-display text-2xl font-bold">Add a category</h2>
      <form action={addCategory} className="mt-4 space-y-4">
        <label className="block text-sm font-medium">Name<input name="name" required className={input} /></label>
        <label className="block text-sm font-medium">Slug (e.g. cozy-videos)<input name="slug" required className={input} /></label>
        <label className="block text-sm font-medium">Description<textarea name="description" rows={2} className={input} /></label>
        <label className="block text-sm font-medium">Tools (comma separated)<input name="tools" className={input} /></label>
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="coming_soon" /> Coming soon</label>
        <button className="btn">Add category</button>
      </form>
    </section>
  );
}
