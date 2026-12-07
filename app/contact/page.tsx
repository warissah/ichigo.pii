import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = { title: "Contact – Pixelicious" };

export default function Contact() {
  const email = process.env.CONTACT_EMAIL; // set in .env.local / Vercel settings
  return (
    <InfoPage title="Say hello ♡">
      <p>Questions about an order, or something not working?</p>
      {email ? (
        <p>Email us at <a href={`mailto:${email}`} className="font-bold underline">{email}</a> and include the email you used to buy.</p>
      ) : (
        <p>Contact details are coming soon.</p>
      )}
    </InfoPage>
  );
}
