import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
await sql`alter table categories add column if not exists preview_url text`;
console.log("ok: category preview column added");
