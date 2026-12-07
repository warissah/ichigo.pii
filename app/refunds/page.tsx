import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = { title: "Refund Policy – Pixelicious" };

export default function Refunds() {
  return (
    <InfoPage title="Refund Policy">
      <p className="rounded-2xl bg-blush p-3 text-sm">Draft text. The owner should review and finalize this before launch.</p>
      <p>Pixelicious products are digital and available to you straight away, so purchases are generally final once you&apos;ve opened your content.</p>
      <p>If something is broken, missing or not as described, contact us within 7 days of your purchase and we&apos;ll fix it or refund you.</p>
      <p>When a refund is issued, access to that product is removed from your library. Refunds go back to your original payment method and can take several business days to appear.</p>
    </InfoPage>
  );
}
