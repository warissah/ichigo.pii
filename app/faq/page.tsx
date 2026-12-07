import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = { title: "FAQ – Pixelicious" };

const faqs = [
  ["What's the difference between a Single Prompt and a Complete Tutorial?", "A Single Prompt gives you the exact prompt for that video as a PDF download. The Whole Tutorial gives you two PDFs: the prompt, and the full step-by-step instructions."],
  ["How do I get what I bought?", "Everything you buy appears in My Library as soon as your payment is confirmed, with download buttons for your PDFs. Log in any time to download them again."],
  ["Do I need an account?", "You can browse without one. You'll be asked to create a free account when you buy, so your purchases stay with you."],
  ["Is payment secure?", "Yes. Payments are handled by Stripe on their own secure page. Your card details never touch our website."],
  ["Which tools do I need?", "Everything you need is listed inside your tutorial PDF."],
  ["Can I get a refund?", "Please read our Refund Policy. It explains when refunds are available."],
  ["Can I share or resell what I buy?", "Purchases are for your own use. Please see the Terms for details."],
];

export default function Faq() {
  return (
    <InfoPage title="Questions ♡">
      {faqs.map(([q, a]) => (
        <details key={q} className="rounded-2xl bg-blush p-4">
          <summary className="cursor-pointer font-bold">{q}</summary>
          <p className="mt-2 text-sm">{a}</p>
        </details>
      ))}
    </InfoPage>
  );
}
