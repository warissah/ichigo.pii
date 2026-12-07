import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
await sql`alter table products add column if not exists prompt_pdf_key text`;
await sql`alter table products add column if not exists tutorial_pdf_key text`;
console.log("ok: PDF columns added");
