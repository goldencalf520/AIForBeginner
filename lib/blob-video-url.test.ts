import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getPlayableVideoUrl } from "./blob-video-url";

describe("getPlayableVideoUrl", () => {
  it("returns public video URLs unchanged", async () => {
    let called = false;
    const url = "https://example.com/video.mp4";

    const result = await getPlayableVideoUrl(url, {
      issueSignedToken: async () => {
        called = true;
        throw new Error("should not sign public URLs");
      },
      presignUrl: async () => {
        called = true;
        throw new Error("should not presign public URLs");
      },
    });

    assert.equal(result, url);
    assert.equal(called, false);
  });

  it("presigns private Vercel Blob video URLs for GET", async () => {
    const signed = {
      clientSigningToken: "client-token",
      delegationToken: "delegation-token",
      validUntil: Date.now() + 60_000,
    };
    const calls: unknown[] = [];

    const result = await getPlayableVideoUrl(
      "https://rrcfnlt1mfrx5yrw.private.blob.vercel-storage.com/videos/work-to-wealth/first-capital.mov",
      {
        issueSignedToken: async (options) => {
          calls.push(["issue", options]);
          return signed;
        },
        presignUrl: async (token, options) => {
          calls.push(["presign", token, options]);
          return { presignedUrl: "https://signed.example/video.mov" };
        },
      }
    );

    assert.equal(result, "https://signed.example/video.mov");
    assert.deepEqual(calls, [
      [
        "issue",
        {
          pathname: "videos/work-to-wealth/first-capital.mov",
          operations: ["get"],
        },
      ],
      [
        "presign",
        signed,
        {
          access: "private",
          operation: "get",
          pathname: "videos/work-to-wealth/first-capital.mov",
        },
      ],
    ]);
  });
});
