import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { getUserId } from "@/lib/session";
import { logout } from "@/app/actions/auth";
import { getIsAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Pixelicious – AI video prompts & tutorials",
  description: "Learn the prompts, tools and techniques behind aesthetic AI videos.",
};

const link = "rounded-full px-3 py-1 hover:bg-blush transition";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const userId = await getUserId();
  const isAdmin = userId ? await getIsAdmin(userId) : false;
  return (
    <html lang="en">
      <body>
        <header className="max-w-6xl mx-auto px-4 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border-2 border-rose/20 bg-white px-5 py-3">
            <Link href="/" className="font-display text-2xl font-bold text-rose">
              Pixelicious<span aria-hidden className="sparkle ml-1 inline-block">✦</span>
            </Link>
            <nav aria-label="Main" className="flex flex-wrap items-center gap-1 text-sm font-bold">
              <Link href="/" className={link}>Home</Link>
              <Link href="/#videos" className={link}>Videos</Link>
              {userId ? (
                <>
                  <Link href="/library" className={link}>My Library</Link>
                  {isAdmin && <Link href="/admin" className={link}>Admin</Link>}
                  <form action={logout}><button className={link}>Log out</button></form>
                </>
              ) : (
                <>
                  <Link href="/login" className={link}>Log in</Link>
                  <Link href="/signup" className="btn !px-4 !py-2">Sign up</Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-24 px-6 py-10 text-center text-sm">
          <p aria-hidden className="mb-2 text-rose">♡ ✦ ♡</p>
          © Pixelicious · <Link href="/about">About</Link> · <Link href="/faq">FAQ</Link> · <Link href="/contact">Contact</Link> · <Link href="/refunds">Refunds</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
        </footer>
      </body>
    </html>
  );
}
