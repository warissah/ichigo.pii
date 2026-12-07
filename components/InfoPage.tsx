export default function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="max-w-3xl mx-auto px-6 pt-10">
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      <div className="card mt-6 space-y-4 p-6 leading-relaxed">{children}</div>
    </section>
  );
}
