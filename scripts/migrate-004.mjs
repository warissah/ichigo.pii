import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
await sql`alter table products add column if not exists preview_url text`;
await sql`alter table products add column if not exists resources text`;
console.log("ok: preview and resources columns added");
