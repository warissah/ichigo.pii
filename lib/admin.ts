import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { getUserId } from "@/lib/session";

export async function getIsAdmin(userId: string): Promise<boolean> {
  const rows = await sql`select is_admin from users where id = ${userId}`;
  return rows.length > 0 && rows[0].is_admin === true;
}

// Call this at the top of EVERY admin page and EVERY admin action.
// Anyone who is not an admin just gets a 404 page.
export async function requireAdmin(): Promise<string> {
  const userId = await getUserId();
  if (!userId || !(await getIsAdmin(userId))) notFound();
  return userId;
}
