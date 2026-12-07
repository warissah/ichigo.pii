import { sql } from "@/lib/db";
import { getUserId } from "@/lib/session";
import { presignPdfDownload, privateConfigured } from "@/lib/r2";

const go = (url: string) => new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store" } });

export async function GET(req: Request, { params }: { params: { slug: string; kind: string } }) {
  const userId = await getUserId();
  if (!userId) return go(new URL("/login?next=/library", req.url).toString());
  if (params.kind !== "prompt" && params.kind !== "tutorial") return new Response("Not found", { status: 404 });
  if (!privateConfigured()) return new Response("Downloads aren't set up yet.", { status: 503 });

  // Ownership check, on the server, every time. Refunded purchases don't count.
  const owned = await sql`select tier from purchases where user_id = ${userId} and product_slug = ${params.slug} and not revoked`;
  const allowed = params.kind === "prompt" ? owned.length > 0 : owned.some((r) => r.tier === "tutorial");
  if (!allowed) return new Response("Not found", { status: 404 });

  const rows = await sql`select prompt_pdf_key, tutorial_pdf_key from products where slug = ${params.slug}`;
  const key = rows[0] ? (params.kind === "prompt" ? rows[0].prompt_pdf_key : rows[0].tutorial_pdf_key) : null;
  if (!key) return new Response("This file isn't available yet.", { status: 404 });

  return go(await presignPdfDownload(key, `${params.slug}-${params.kind}.pdf`));
}
