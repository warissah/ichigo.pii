import Link from "next/link";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { togglePublish } from "@/app/actions/admin";

export default async function Admin() {
  await requireAdmin();
  const [stats] = await sql`select count(*) filter (where status = 'paid') as paid,
    coalesce(sum(total_cents) filter (where status = 'paid'), 0) as revenue from orders`;
  const products = await sql`select p.slug, p.title, p.published, p.prompt_price_cents, p.tutorial_price_cents, p.preview_url, p.prompt_pdf_key, p.tutorial_pdf_key, c.name as category
    from products p left join categories c on c.id = p.category_id order by p.created_at desc, p.title`;
  const recent = await sql`select u.email, pu.product_slug, pu.tier, pu.created_at, pu.revoked
    from purchases pu join users u on u.id = pu.user_id order by pu.created_at desc limit 20`;

  return (
    <section className="max-w-5xl mx-auto px-6 pt-8">
      <h1 className="font-display text-4xl font-extrabold">Admin</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 max-w-md">
        <div className="rounded-3xl bg-white p-4 shadow-md"><p className="text-sm">Paid orders</p><p className="text-2xl font-bold">{Number(stats.paid)}</p></div>
        <div className="rounded-3xl bg-white p-4 shadow-md"><p className="text-sm">Revenue (not refunded)</p><p className="text-2xl font-bold">${(Number(stats.revenue) / 100).toFixed(2)}</p></div>
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Products</h2>
        <div className="flex gap-3">
          <Link href="/admin/categories" className="rounded-full bg-blush px-4 py-2 font-bold hover:bg-peach">Categories</Link>
          <Link href="/admin/products/new" className="rounded-full bg-rose text-white px-4 py-2 font-bold hover:bg-berry">Add product</Link>
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {products.map((p) => (
          <li key={p.slug} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-md">
            <div>
              <p className="font-bold">{p.title} {!p.published && <span className="ml-2 rounded-full bg-peach px-2 py-0.5 text-xs">Unpublished</span>}</p>
              <p className="text-sm">{p.category ?? "No category"} · Prompt ${(p.prompt_price_cents / 100).toFixed(2)} · Tutorial ${(p.tutorial_price_cents / 100).toFixed(2)} · {p.preview_url ? "Video ✓" : "No video"} · {p.prompt_pdf_key ? "Prompt PDF ✓" : "No prompt PDF"} · {p.tutorial_pdf_key ? "Tutorial PDF ✓" : "No tutorial PDF"}</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <Link href={`/admin/products/${p.slug}`} className="underline">Edit</Link>
              <form action={togglePublish}>
                <input type="hidden" name="slug" value={p.slug} />
                <input type="hidden" name="publish" value={p.published ? "0" : "1"} />
                <button className="underline">{p.published ? "Unpublish" : "Publish"}</button>
              </form>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-display text-2xl font-bold">Recent purchases</h2>
      {recent.length === 0 ? <p className="mt-3 text-sm">No purchases yet.</p> : (
        <ul className="mt-4 space-y-2 text-sm">
          {recent.map((r, i) => (
            <li key={i} className="rounded-2xl bg-white p-3 shadow-sm">
              {r.email} · {r.product_slug} · {r.tier}{r.revoked ? " · refunded" : ""} · {new Date(r.created_at).toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
