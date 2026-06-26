// Vercel Blob upload diagnostics — runs server-side (no browser CORS),
// so it can read the REAL error body that the browser hides.
//
// Usage:
//   BLOB_READ_WRITE_TOKEN="vercel_blob_rw_xxx" node scripts/blob-debug.mjs
//
// It runs three checks against the exact same Blob API the admin page uses.

import { put } from "@vercel/blob";
import {
  createMultipartUpload,
  generateClientTokenFromReadWriteToken,
} from "@vercel/blob/client";

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  console.error("Set BLOB_READ_WRITE_TOKEN env var first.");
  process.exit(1);
}

// rw token format: vercel_blob_rw_<storeId>_<secret> — store id is the 4th segment.
const storeId = token.split("_")[3] ?? "";
console.log("Token store id:", storeId || "(could not parse)");
console.log("Token prefix:  ", token.slice(0, 22) + "...");
console.log("");

// 1) Plain server-side put — confirms the token + store are valid at all.
async function checkPut() {
  try {
    const blob = await put("videos/_debug.txt", "hello", {
      access: "public",
      token,
      addRandomSuffix: true,
      contentType: "text/plain",
    });
    console.log("✅ [1] server put() OK ->", blob.url);
  } catch (e) {
    console.log("❌ [1] server put() FAILED:", e?.message || e);
  }
}

// 2) Server-side multipart create — same /mpu endpoint, no client token wrapper.
async function checkServerMultipart() {
  try {
    const mpu = await createMultipartUpload("videos/_debug.mov", {
      access: "public",
      token,
      addRandomSuffix: true,
      contentType: "video/quicktime",
    });
    console.log("✅ [2] server multipart create OK -> uploadId:", mpu.uploadId);
  } catch (e) {
    console.log("❌ [2] server multipart create FAILED:", e?.message || e);
  }
}

// 3) Replicate the BROWSER request exactly: build a client token with the same
//    options as app/api/admin/blob-upload/route.ts, then hit /mpu?action=create
//    and print the raw status + body that CORS hides in the browser.
async function checkClientTokenMultipart(validUntilMs, label) {
  const pathname = "videos/_debug_client.mov";
  let clientToken;
  try {
    clientToken = await generateClientTokenFromReadWriteToken({
      token,
      pathname,
      allowedContentTypes: ["video/quicktime", "video/mp4"],
      maximumSizeInBytes: 1024 * 1024 * 1024,
      addRandomSuffix: true,
      validUntil: validUntilMs,
    });
  } catch (e) {
    console.log(`❌ [3:${label}] could not generate client token:`, e?.message || e);
    return;
  }

  const url = `https://vercel.com/api/blob/mpu?pathname=${encodeURIComponent(pathname)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      authorization: `Bearer ${clientToken}`,
      "x-api-version": "12",
      "x-vercel-blob-store-id": storeId,
      "x-mpu-action": "create",
      "content-type": "application/json",
    },
  });
  const text = await res.text();
  const tag = res.ok ? "✅" : "❌";
  console.log(`${tag} [3:${label}] mpu create -> HTTP ${res.status}`);
  console.log(`     body: ${text.slice(0, 500)}`);
}

await checkPut();
await checkServerMultipart();
// 2h matches the current code (suspected too long); 50min is under the 1h default.
await checkClientTokenMultipart(Date.now() + 2 * 60 * 60 * 1000, "validUntil=2h");
await checkClientTokenMultipart(Date.now() + 50 * 60 * 1000, "validUntil=50m");
