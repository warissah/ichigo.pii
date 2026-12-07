import Link from "next/link";
import { signup } from "@/app/actions/auth";

export default function Signup({ searchParams }: { searchParams: { error?: string; next?: string } }) {
  return (
    <section className="max-w-md mx-auto px-6 pt-10">
      <h1 className="font-display text-4xl font-extrabold">Create your account</h1>
      {searchParams.error && <p role="alert" className="mt-4 rounded-2xl bg-blush p-3 text-sm">{searchParams.error}</p>}
      <form action={signup} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={searchParams.next || "/"} />
        <label className="block text-sm font-medium">Email
          <input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded-2xl border border-rose/30 bg-white px-4 py-3" />
        </label>
        <label className="block text-sm font-medium">Password (8+ characters)
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className="mt-1 w-full rounded-2xl border border-rose/30 bg-white px-4 py-3" />
        </label>
        <button className="rounded-full bg-rose text-white px-6 py-3 font-bold hover:bg-berry transition">Sign up</button>
      </form>
      <p className="mt-4 text-sm">Already have an account? <Link href={`/login?next=${encodeURIComponent(searchParams.next || "/")}`} className="underline">Log in</Link></p>
    </section>
  );
}
