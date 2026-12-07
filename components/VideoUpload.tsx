"use client";
import { useState } from "react";
import { createPreviewUpload } from "@/app/actions/upload";

// A file picker that uploads the video to storage, then fills a hidden field with its link.
// The surrounding form's Save button stores that link.
export default function VideoUpload({ name, defaultValue = "", label }: { name: string; defaultValue?: string; label: string }) {
  const [url, setUrl] = useState(defaultValue);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatus("Preparing upload…");
    const res = await createPreviewUpload(file.type, file.size);
    if ("error" in res) { setStatus(res.error); setBusy(false); return; }

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", res.uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) setStatus(`Uploading… ${Math.round((ev.loaded / ev.total) * 100)}%`); };
    xhr.onload = () => {
      setBusy(false);
      if (xhr.status >= 200 && xhr.status < 300) { setUrl(res.publicUrl); setStatus("Uploaded ✓ Now click Save."); }
      else setStatus(`Upload failed (${xhr.status}). Check the bucket's CORS settings.`);
    };
    xhr.onerror = () => { setBusy(false); setStatus("Upload failed. Check the bucket's CORS settings and your connection."); };
    xhr.send(file);
  }

  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <input type="hidden" name={name} value={url} />
      <input type="file" accept="video/mp4,video/webm" onChange={onPick} disabled={busy} aria-label={label}
        className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-blush file:px-4 file:py-2 file:font-bold" />
      <p role="status" className="mt-1 text-sm">{status}</p>
      {url && (
        <div className="mt-2 flex items-center gap-3">
          <video src={url} muted controls playsInline preload="metadata" className="h-24 rounded-xl bg-black" />
          <button type="button" onClick={() => { setUrl(""); setStatus("Removed. Click Save to apply."); }} className="text-sm underline">Remove video</button>
        </div>
      )}
    </div>
  );
}
