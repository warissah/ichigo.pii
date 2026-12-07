import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
await sql`alter table products add column if not exists upgrade_price_cents int`;
console.log("ok: upgrade price column added");
