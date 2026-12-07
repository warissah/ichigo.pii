export const dynamic = "force-dynamic";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/catalog";
import HoverVideo from "@/components/HoverVideo";

export default async function Home() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return (
    <>
      <section className="relative max-w-6xl mx-auto px-6 pt-12 pb-10">
        <span aria-hidden className="sparkle absolute left-2 top-6 text-3xl text-rose">✦</span>
        <h1 className="font-display text-5xl md:text-6xl font-bold leading-tight max-w-3xl">Create Dreamy AI Videos With Pixelicious ✨</h1>
        <p className="mt-5 text-lg max-w-prose">Learn the prompts, tools, and creative techniques behind aesthetic AI videos. Tap a video to get its prompt or the full tutorial.</p>
        <img src="/banner.png" alt="Pixelicious: dreamy AI video prompts and tutorials"   alt="Pixelicious: dreamy AI video prompts and tutorials"
  className="mx-auto mt-4 h-auto w-full max-w-md rounded-[2rem] border-2 border-rose/20" />
      </section>
      <section id="videos" className="max-w-6xl mx-auto space-y-14 px-6">
        {categories.map((c) => {
          const list = products.filter((p) => p.category === c.slug);
          return (
            <div key={c.slug} id={c.slug} className="scroll-mt-24">
              <h2 className="font-display text-3xl font-bold">{c.name}</h2>
              {list.length === 0 ? <p className="mt-3 text-sm">Coming soon ♡</p> : (
                <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {list.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/product/${p.slug}`} aria-label={`Buy ${p.title}`} className="card group block overflow-hidden !rounded-[1.5rem]">
                        {p.previewUrl ? (
                          <HoverVideo src={p.previewUrl} className="aspect-[9/16] w-full bg-black object-cover" />
                        ) : (
                          <div className="grid aspect-[9/16] place-items-center bg-blush p-3 text-center text-sm font-bold">{p.title}</div>
                        )}
                        <span className="block bg-rose py-2.5 text-center font-bold text-white transition group-hover:bg-berry">Buy</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
}