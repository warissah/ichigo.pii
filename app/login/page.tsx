import Link from "next/link";
import { login } from "@/app/actions/auth";

export default function Login({ searchParams }: { searchParams: { error?: string; next?: string } }) {
  return (
    <section className="max-w-md mx-auto px-6 pt-10">
      <h1 className="font-display text-4xl font-extrabold">Log in</h1>
      {searchParams.error && <p role="alert" className="mt-4 rounded-2xl bg-blush p-3 text-sm">{searchParams.error}</p>}
      <form action={login} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={searchParams.next || "/"} />
        <label className="block text-sm font-medium">Email
          <input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded-2xl border border-rose/30 bg-white px-4 py-3" />
        </label>
        <label className="block text-sm font-medium">Password
          <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-2xl border border-rose/30 bg-white px-4 py-3" />
        </label>
        <button className="rounded-full bg-rose text-white px-6 py-3 font-bold hover:bg-berry transition">Log in</button>
      </form>
      <p className="mt-4 text-sm">New here? <Link href={`/signup?next=${encodeURIComponent(searchParams.next || "/")}`} className="underline">Create an account</Link></p>
    </section>
  );
}
