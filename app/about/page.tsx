import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = { title: "About – Pixelicious" };

export default function About() {
  return (
    <InfoPage title="About Pixelicious ♡">
      <p>Pixelicious started as a social media account full of aesthetic, dreamy AI-generated videos: cozy scenes, sweet characters and little worlds you want to stay in.</p>
      <p>This shop shares the prompts and the step-by-step process behind those videos, so you can make your own.</p>
      <p>Pick a video style, watch the preview, and choose a single prompt or a complete tutorial.</p>
    </InfoPage>
  );
}
