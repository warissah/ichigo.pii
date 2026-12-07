"use client";
import { useState } from "react";
import { createPdfUpload } from "@/app/actions/upload";

// Uploads a PDF to private storage, then fills a hidden field with its storage key.
// The form's Save button stores the key.
export default function PdfUpload({ name, defaultValue = "", label }: { name: string; defaultValue?: string; label: string }) {
  const [key, setKey] = useState(defaultValue);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") { setStatus("Please choose a PDF file."); return; }
    setBusy(true);
    setStatus("Preparing upload…");
    const res = await createPdfUpload(file.size);
    if ("error" in res) { setStatus(res.error); setBusy(false); return; }

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", res.uploadUrl);
    xhr.setRequestHeader("Content-Type", "application/pdf");
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) setStatus(`Uploading… ${Math.round((ev.loaded / ev.total) * 100)}%`); };
    xhr.onload = () => {
      setBusy(false);
      if (xhr.status >= 200 && xhr.status < 300) { setKey(res.key); setStatus(`Uploaded ✓ ${file.name}. Now click Save.`); }
      else setStatus(`Upload failed (${xhr.status}). Check the private bucket's CORS settings and the API token.`);
    };
    xhr.onerror = () => { setBusy(false); setStatus("Upload failed. Check the private bucket's CORS settings."); };
    xhr.send(file);
  }

  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <input type="hidden" name={name} value={key} />
      <input type="file" accept="application/pdf" onChange={onPick} disabled={busy} aria-label={label}
        className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-blush file:px-4 file:py-2 file:font-bold" />
      <p role="status" className="mt-1 text-sm">{status}</p>
      {key && (
        <p className="mt-1 text-sm">✓ A PDF is saved here. <button type="button" onClick={() => { setKey(""); setStatus("Removed. Click Save to apply."); }} className="underline">Remove</button></p>
      )}
    </div>
  );
}
