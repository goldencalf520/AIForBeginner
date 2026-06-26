import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BLOB_MULTIPART_UPLOAD_MIN_BYTES,
  blobUploadTokenOptions,
} from "./blob-upload-policy";

describe("blobUploadTokenOptions", () => {
  it("does not override the Vercel Blob client token expiry", () => {
    const options = blobUploadTokenOptions();

    assert.equal("validUntil" in options, false);
  });

  it("uses multipart only for genuinely large client uploads", () => {
    assert.equal(BLOB_MULTIPART_UPLOAD_MIN_BYTES, 100 * 1024 * 1024);
  });
});
