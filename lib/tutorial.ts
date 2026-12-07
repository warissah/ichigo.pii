export type Resource = { name: string; url: string; note: string };
export type Step = { title: string; body: string };

// Only normal web links are allowed (blocks things like javascript: links).
export function safeUrl(u: string): string {
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:" ? x.toString() : "";
  } catch {
    return "";
  }
}

// One resource per line:  Name | https://link | optional note
export function parseResources(text: string | null): Resource[] {
  return (text || "").split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
    const [name, url = "", ...note] = line.split("|").map((s) => s.trim());
    return { name, url: safeUrl(url), note: note.join(" | ") };
  }).filter((r) => r.name);
}

// Steps are separated by a line containing only ---   (first line of each step = its title)
export function parseSteps(text: string | null): Step[] {
  return (text || "").split(/^\s*---\s*$/m).map((b) => b.trim()).filter(Boolean).map((block) => {
    const [first, ...rest] = block.split("\n");
    return { title: first.trim(), body: rest.join("\n").trim() };
  });
}
