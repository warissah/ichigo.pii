import { redirect } from "next/navigation";

// Categories now live on the homepage, so old category links just jump there.
export default function Cat({ params }: { params: { slug: string } }) {
  redirect(`/#${params.slug}`);
}
