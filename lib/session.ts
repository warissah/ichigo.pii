import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

function key() {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is missing from .env.local");
  return new TextEncoder().encode(process.env.AUTH_SECRET);
}

// After a correct login: store a signed ticket in the browser.
export async function createSession(userId: string) {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(key());
  cookies().set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

// Returns the logged-in user's id, or null. A fake or edited ticket fails.
export async function getUserId(): Promise<string | null> {
  const token = cookies().get("session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload.userId as string;
  } catch {
    return null;
  }
}

export function destroySession() {
  cookies().delete("session");
}