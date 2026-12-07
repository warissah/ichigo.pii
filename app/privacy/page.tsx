import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = { title: "Privacy Policy – Pixelicious" };

export default function Privacy() {
  return (
    <InfoPage title="Privacy Policy">
      <p className="rounded-2xl bg-blush p-3 text-sm">Draft text. The owner should review and finalize this before launch.</p>
      <p><b>What we collect.</b> Your email address, your password (stored only in scrambled form, never as plain text), and a record of what you bought.</p>
      <p><b>Payments.</b> Payments are processed by Stripe. Your card details go to Stripe and never reach our website.</p>
      <p><b>Where data is kept.</b> Account and purchase records are stored in a hosted database, and videos are stored with a cloud storage provider.</p>
      <p><b>Cookies.</b> We use a login cookie to keep you signed in.</p>
      <p><b>Your data.</b> We don&apos;t sell your personal information. To ask about or delete your data, please contact us.</p>
    </InfoPage>
  );
}
