"use server";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

const toCents = (v: FormDataEntryValue | null) => Math.round(parseFloat(String(v || "0")) * 100);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const PDF_KEY = /^pdfs\/[0-9a-f-]{36}\.pdf$/;

export async function saveProduct(form: FormData) {
  await requireAdmin(); // server actions are public endpoints, so check every time
  const original = String(form.get("original") || "");
  const fail = (m: string): never => redirect(`/admin/products/${original || "new"}?error=${encodeURIComponent(m)}`);

  const slug = original || String(form.get("slug") || "").trim().toLowerCase();
  const title = String(form.get("title") || "").trim();
  const cat = String(form.get("category") || "");
  const promptCents = toCents(form.get("prompt_price"));
  const tutorialCents = toCents(form.get("tutorial_price"));
  if (!SLUG.test(slug)) fail("Slug can only use lowercase letters, numbers and dashes.");
  if (!title) fail("Title is required.");
  if (!(promptCents >= 50 && tutorialCents >= 50)) fail("Prices must be at least $0.50 (Stripe's minimum).");
  const cats = await sql`select 1 from categories where slug = ${cat}`;
  if (cats.length === 0) fail("Pick a category.");

  const description = String(form.get("description") || "").trim();
  const promptText = String(form.get("prompt_text") || "");
  const published = form.get("published") === "on";
  const upgradeRaw = String(form.get("upgrade_price") || "").trim();
  const upgradeCents = upgradeRaw ? toCents(upgradeRaw) : null; // blank = tutorial price minus prompt price
  if (upgradeCents !== null && upgradeCents < 50) fail("The upgrade price must be at least $0.50 (Stripe's minimum).");
  const previewUrl = String(form.get("preview_url") || "").trim();
  const promptPdf = String(form.get("prompt_pdf_key") || "").trim();
  const tutorialPdf = String(form.get("tutorial_pdf_key") || "").trim();
  if (previewUrl && !/^https:\/\//i.test(previewUrl)) fail("The preview video link must start with https://");
  if ((promptPdf && !PDF_KEY.test(promptPdf)) || (tutorialPdf && !PDF_KEY.test(tutorialPdf))) fail("That PDF reference isn't valid. Upload the file again.");

  if (original) {
    await sql`update products set title = ${title}, category_id = (select id from categories where slug = ${cat}),
      description = ${description}, prompt_price_cents = ${promptCents}, tutorial_price_cents = ${tutorialCents}, upgrade_price_cents = ${upgradeCents},
      prompt_text = ${promptText}, prompt_pdf_key = ${promptPdf}, tutorial_pdf_key = ${tutorialPdf},
      preview_url = ${previewUrl}, published = ${published} where slug = ${original}`;
  } else {
    const exists = await sql`select 1 from products where slug = ${slug}`;
    if (exists.length > 0) fail("That slug is already used.");
    await sql`insert into products (slug, title, category_id, description, prompt_price_cents, tutorial_price_cents, upgrade_price_cents, prompt_text, prompt_pdf_key, tutorial_pdf_key, preview_url, published)
      values (${slug}, ${title}, (select id from categories where slug = ${cat}), ${description}, ${promptCents}, ${tutorialCents}, ${upgradeCents}, ${promptText}, ${promptPdf}, ${tutorialPdf}, ${previewUrl}, ${published})`;
  }
  redirect("/admin");
}

export async function togglePublish(form: FormData) {
  await requireAdmin();
  await sql`update products set published = ${form.get("publish") === "1"} where slug = ${String(form.get("slug"))}`;
  redirect("/admin");
}

export async function addCategory(form: FormData) {
  await requireAdmin();
  const fail = (m: string): never => redirect(`/admin/categories?error=${encodeURIComponent(m)}`);
  const slug = String(form.get("slug") || "").trim().toLowerCase();
  const name = String(form.get("name") || "").trim();
  if (!SLUG.test(slug)) fail("Slug can only use lowercase letters, numbers and dashes.");
  if (!name) fail("Name is required.");
  const exists = await sql`select 1 from categories where slug = ${slug}`;
  if (exists.length > 0) fail("That slug is already used.");
  await sql`insert into categories (slug, name, description, tools, coming_soon, sort)
    values (${slug}, ${name}, ${String(form.get("description") || "")}, ${String(form.get("tools") || "")},
            ${form.get("coming_soon") === "on"}, (select coalesce(max(sort), 0) + 1 from categories))`;
  redirect("/admin/categories");
}

export async function setCategoryPreview(form: FormData) {
  await requireAdmin();
  const url = String(form.get("preview_url") || "").trim();
  if (url && !/^https:\/\//i.test(url)) redirect(`/admin/categories?error=${encodeURIComponent("The preview video link must start with https://")}`);
  await sql`update categories set preview_url = ${url} where slug = ${String(form.get("slug"))}`;
  redirect("/admin/categories");
}
