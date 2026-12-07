import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
await sql`alter table products add column if not exists prompt_text text`;
await sql`alter table products add column if not exists instructions text`;
console.log("ok: database columns added");
