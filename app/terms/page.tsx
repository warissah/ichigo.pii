import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = { title: "Terms – Pixelicious" };

export default function Terms() {
  return (
    <InfoPage title="Terms of Use">
      <p className="rounded-2xl bg-blush p-3 text-sm">Draft text. The owner should review and finalize this before launch.</p>
      <p><b>Your purchase.</b> When you buy a prompt or tutorial, you get a personal, non-transferable license to use it to create your own videos.</p>
      <p><b>Please don&apos;t.</b> Resell, share, publish or redistribute the prompts, tutorials or videos you buy.</p>
      <p><b>Results vary.</b> AI tools change and results can differ. We can&apos;t guarantee a specific result, view count or income.</p>
      <p><b>Other tools.</b> You&apos;re responsible for following the rules of any third-party tools you use.</p>
      <p><b>Accounts.</b> Keep your login private. We may suspend accounts used to break these terms.</p>
    </InfoPage>
  );
}
