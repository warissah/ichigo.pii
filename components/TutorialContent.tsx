import { parseResources, parseSteps } from "@/lib/tutorial";
import CopyBox from "@/components/CopyBox";

type Props = { tier: "prompt" | "tutorial"; promptText?: string | null; instructions?: string | null; resources?: string | null };

// What a buyer sees: a prompt box for a Single Prompt, or the full organised tutorial.
export default function TutorialContent({ tier, promptText, instructions, resources }: Props) {
  const isTutorial = tier === "tutorial";
  const res = isTutorial ? parseResources(resources ?? null) : [];
  const steps = isTutorial ? parseSteps(instructions ?? null) : [];
  return (
    <div>
      {isTutorial && res.length > 0 && (
        <div className="mt-2">
          <h3 className="font-display text-xl font-bold">What you&apos;ll need</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {res.map((x, i) => (
              <li key={i} className="rounded-2xl bg-blush px-4 py-2 text-sm">
                {x.url ? <a href={x.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">{x.name}</a> : <b>{x.name}</b>}
                {x.note && <span> · {x.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-5">
        <h3 className="font-display text-xl font-bold">{isTutorial ? "The prompt" : "Your prompt"}</h3>
        <div className="mt-2">{promptText ? <CopyBox text={promptText} /> : <p className="text-sm">The prompt is coming soon.</p>}</div>
      </div>
      {isTutorial && (
        <div className="mt-6">
          <h3 className="font-display text-xl font-bold">Step by step</h3>
          {steps.length === 0 ? <p className="mt-2 text-sm">The steps for this tutorial are coming soon.</p> : (
            <ol className="mt-3 space-y-4">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rose text-white font-display font-bold" aria-hidden>{i + 1}</span>
                  <div><p className="font-bold">{s.title}</p>{s.body && <p className="mt-1 whitespace-pre-wrap text-sm">{s.body}</p>}</div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
