import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is missing from .env.local"); process.exit(1); }
const sql = neon(url);

// Neon runs one statement at a time, so split the file at each ";"
const statements = readFileSync("db/schema.sql", "utf8")
  .split(";")
  .map((s) => s.trim())
  .filter((s) => /create table/i.test(s));

for (const s of statements) {
  const name = s.match(/create table\s+(\w+)/i)[1];
  await sql.query(s.replace(/create table\s+/i, "create table if not exists "));
  console.log("ok:", name);
}
console.log("Done. Tables are ready.");