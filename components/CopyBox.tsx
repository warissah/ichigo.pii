"use client";
import { useState } from "react";

export default function CopyBox({ text, label = "Copy prompt" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }
  return (
    <div className="rounded-2xl border border-rose/30 bg-cream p-4">
      <p className="whitespace-pre-wrap text-sm">{text}</p>
      <button type="button" onClick={copy} className="mt-3 rounded-full bg-rose text-white px-4 py-1.5 text-sm font-bold hover:bg-berry transition">
        {state === "copied" ? "Copied ✓" : state === "failed" ? "Copy failed, select the text instead" : label}
      </button>
      <span role="status" className="sr-only">{state === "copied" ? "Copied to clipboard" : ""}</span>
    </div>
  );
}
