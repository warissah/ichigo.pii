"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";

// Only allow paths inside our own site, so nobody can use login to send people elsewhere.
function safeNext(v: FormDataEntryValue | null): string {
  const s = String(v || "/");
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/";
}
const back = (page: string, error: string, next: string) =>
  `/${page}?error=${encodeURIComponent(error)}&next=${encodeURIComponent(next)}`;

export async function signup(form: FormData) {
  const next = safeNext(form.get("next"));
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  if (!/^\S+@\S+\.\S+$/.test(email)) redirect(back("signup", "Enter a valid email.", next));
  if (password.length < 8) redirect(back("signup", "Password must be at least 8 characters.", next));

  const hash = await bcrypt.hash(password, 10);
  const rows = await sql`
    insert into users (email, password_hash) values (${email}, ${hash})
    on conflict (email) do nothing returning id`;
  if (rows.length === 0) redirect(back("signup", "That email already has an account. Try logging in.", next));

  await createSession(rows[0].id as string);
  redirect(next);
}

export async function login(form: FormData) {
  const next = safeNext(form.get("next"));
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  const rows = await sql`select id, password_hash from users where email = ${email}`;
  const ok = rows.length > 0 && (await bcrypt.compare(password, rows[0].password_hash as string));
  if (!ok) redirect(back("login", "Wrong email or password.", next));

  await createSession(rows[0].id as string);
  redirect(next);
}

export async function logout() {
  destroySession();
  redirect("/");
}
