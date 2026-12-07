// Reads categories and products from the database (this replaces the old sample list).
import { sql } from "@/lib/db";

export type Category = { slug: string; name: string; description: string; tools: string[]; from: number | null; productCount: number; comingSoon: boolean; hue: string; previewUrl: string };
export type Product = { slug: string; category: string; title: string; description: string; tool: string; promptPrice: number; tutorialPrice: number; upgradePrice: number; previewUrl: string };

export async function getCategories(): Promise<Category[]> {
  const rows = await sql`
    select c.slug, c.name, c.description, c.tools, c.hue, c.coming_soon,
      (select min(least(p.prompt_price_cents, p.tutorial_price_cents)) from products p where p.category_id = c.id and p.published) as from_cents,
      (select count(*) from products p2 where p2.category_id = c.id and p2.published) as product_count,
      coalesce(nullif(c.preview_url, ''), (select p.preview_url from products p where p.category_id = c.id and p.published and coalesce(p.preview_url, '') <> '' order by p.created_at desc limit 1)) as preview_url
    from categories c order by c.sort, c.name`;
  return rows.map((r) => ({
    slug: r.slug, name: r.name, description: r.description ?? "",
    tools: String(r.tools || "").split(",").map((t) => t.trim()).filter(Boolean),
    from: r.from_cents ? r.from_cents / 100 : null, productCount: Number(r.product_count ?? 0),
    comingSoon: !!r.coming_soon, hue: r.hue || "from-blush to-peach", previewUrl: r.preview_url ?? "",
  }));
}

export async function getProducts(): Promise<Product[]> {
  const rows = await sql`
    select p.slug, c.slug as category, p.title, p.description, p.tool, p.prompt_price_cents, p.tutorial_price_cents, p.upgrade_price_cents, p.preview_url
    from products p join categories c on c.id = p.category_id
    where p.published order by p.created_at desc, p.title`;
  return rows.map((r) => ({
    slug: r.slug, category: r.category, title: r.title, description: r.description ?? "", tool: r.tool ?? "",
    promptPrice: r.prompt_price_cents / 100, tutorialPrice: r.tutorial_price_cents / 100,
    upgradePrice: (r.upgrade_price_cents ?? Math.max(50, r.tutorial_price_cents - r.prompt_price_cents)) / 100, previewUrl: r.preview_url ?? "",
  }));
}
