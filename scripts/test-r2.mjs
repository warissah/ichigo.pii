// Run: node --env-file=.env.local scripts/test-r2.mjs
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { readFileSync } from "node:fs";

const need = ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET", "R2_PUBLIC_URL"];
const missing = need.filter((k) => !process.env[k]);
if (missing.length) { console.log("MISSING in .env.local:", missing.join(", ")); process.exit(1); }

const origin = process.env.TEST_ORIGIN || "http://localhost:3000";
console.log("SDK version:", JSON.parse(readFileSync("node_modules/@aws-sdk/client-s3/package.json", "utf8")).version);
console.log("Bucket:", process.env.R2_BUCKET);
console.log("Account ID length:", process.env.R2_ACCOUNT_ID.length, "(should be 32)");
console.log("Public URL:", process.env.R2_PUBLIC_URL);

const client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});
const key = `previews/test-${Date.now()}.mp4`;
const url = await getSignedUrl(client, new PutObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key, ContentType: "video/mp4" }), { expiresIn: 300 });
const u = new URL(url);
console.log("Upload host:", u.host);
console.log("Signed headers:", u.searchParams.get("X-Amz-SignedHeaders"));
console.log("Has checksum params:", /checksum/i.test(url) ? "YES (may break R2)" : "no");

const cors = (r) => `allow-origin=${r.headers.get("access-control-allow-origin")} allow-headers=${r.headers.get("access-control-allow-headers")}`;
try {
  const r = await fetch(url, { method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "PUT", "Access-Control-Request-Headers": "content-type" } });
  console.log("1) Preflight:", r.status, cors(r));
} catch (e) { console.log("1) Preflight could not connect:", e.cause?.code || e.message); }
try {
  const r = await fetch(url, { method: "PUT", headers: { "Content-Type": "video/mp4", Origin: origin }, body: new Uint8Array(1024) });
  console.log("2) Upload:", r.status, cors(r));
  if (!r.ok) console.log((await r.text()).slice(0, 400));
  else console.log("Upload worked. A tiny test file was saved as", key, "(you can delete it in R2).");
} catch (e) { console.log("2) Upload could not connect:", e.cause?.code || e.message); }