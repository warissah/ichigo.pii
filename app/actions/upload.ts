"use server";
import { requireAdmin } from "@/lib/admin";
import { presignPreviewUpload, presignPdfUpload, r2Configured, privateConfigured } from "@/lib/r2";

export async function createPreviewUpload(contentType: string, size: number): Promise<{ uploadUrl: string; publicUrl: string } | { error: string }> {
  await requireAdmin(); // only admins can get an upload link
  if (!r2Configured()) return { error: "File storage isn't set up yet (missing R2 settings in .env.local)." };
  if (contentType !== "video/mp4" && contentType !== "video/webm") return { error: "Please choose an MP4 or WebM video." };
  if (!(size > 0 && size <= 50 * 1024 * 1024)) return { error: "The video must be under 50 MB." };
  return presignPreviewUpload(contentType);
}

export async function createPdfUpload(size: number): Promise<{ uploadUrl: string; key: string } | { error: string }> {
  await requireAdmin();
  if (!privateConfigured()) return { error: "Private storage isn't set up yet (missing R2_PRIVATE_BUCKET in .env.local)." };
  if (!(size > 0 && size <= 25 * 1024 * 1024)) return { error: "The PDF must be under 25 MB." };
  return presignPdfUpload();
}
