import CopyBox from "@/components/CopyBox";

type Props = { slug: string; tier: "prompt" | "tutorial"; promptText?: string | null; hasPromptPdf: boolean; hasTutorialPdf: boolean };

// What a buyer gets: PDF downloads (1 for a prompt, 2 for a tutorial) and an optional copy box.
// These are plain links (not <Link>) because each one hits the download route, which checks ownership.
export default function Downloads({ slug, tier, promptText, hasPromptPdf, hasTutorialPdf }: Props) {
  const isTutorial = tier === "tutorial";
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {hasPromptPdf && <a href={`/api/download/${slug}/prompt`} className="btn">⬇ Download prompt (PDF)</a>}
        {isTutorial && hasTutorialPdf && <a href={`/api/download/${slug}/tutorial`} className="btn">⬇ Download tutorial (PDF)</a>}
      </div>
      {(!hasPromptPdf || (isTutorial && !hasTutorialPdf)) && <p className="mt-3 text-sm">Some files are still being added. Check back soon ♡</p>}
      {promptText && <div className="mt-5"><h3 className="font-display text-xl font-bold">Copy the prompt</h3><div className="mt-2"><CopyBox text={promptText} /></div></div>}
    </div>
  );
}
