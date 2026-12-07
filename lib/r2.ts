import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";

const haveKeys = () => !!(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY);
// Public bucket: preview videos. Private bucket: the paid PDFs.
export const r2Configured = () => haveKeys() && !!(process.env.R2_BUCKET && process.env.R2_PUBLIC_URL);
export const privateConfigured = () => haveKeys() && !!process.env.R2_PRIVATE_BUCKET;

function client() {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
  });
}

// One-time, 5-minute upload link for a preview video (public bucket).
export async function presignPreviewUpload(contentType: "video/mp4" | "video/webm") {
  const key = `previews/${randomUUID()}.${contentType === "video/mp4" ? "mp4" : "webm"}`;
  const uploadUrl = await getSignedUrl(client(), new PutObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: key, ContentType: contentType }), { expiresIn: 300 });
  return { uploadUrl, publicUrl: `${process.env.R2_PUBLIC_URL!.replace(/\/$/, "")}/${key}` };
}

// One-time, 5-minute upload link for a PDF (private bucket). We store only the key.
export async function presignPdfUpload() {
  const key = `pdfs/${randomUUID()}.pdf`;
  const uploadUrl = await getSignedUrl(client(), new PutObjectCommand({ Bucket: process.env.R2_PRIVATE_BUCKET!, Key: key, ContentType: "application/pdf" }), { expiresIn: 300 });
  return { uploadUrl, key };
}

// 60-second download link, only created after we've checked the buyer owns the product.
export async function presignPdfDownload(key: string, filename: string) {
  return getSignedUrl(client(), new GetObjectCommand({
    Bucket: process.env.R2_PRIVATE_BUCKET!, Key: key,
    ResponseContentDisposition: `attachment; filename="${filename}"`, ResponseContentType: "application/pdf",
  }), { expiresIn: 60 });
}
