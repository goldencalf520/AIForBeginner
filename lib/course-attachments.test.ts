import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseCourseAttachments, stringifyCourseAttachments } from "./course-attachments";

describe("course attachments", () => {
  it("parses valid attachment JSON and ignores incomplete rows", () => {
    const attachments = parseCourseAttachments(
      JSON.stringify([
        {
          title: "第一部分讲义",
          url: "https://example.com/part-1.pdf",
          sizeLabel: "55 MB",
        },
        { title: "缺少 URL" },
        null,
      ])
    );

    assert.deepEqual(attachments, [
      {
        title: "第一部分讲义",
        url: "https://example.com/part-1.pdf",
        sizeLabel: "55 MB",
      },
    ]);
  });

  it("returns an empty list for invalid JSON", () => {
    assert.deepEqual(parseCourseAttachments("{bad json"), []);
  });

  it("stringifies attachments for admin editing", () => {
    assert.equal(
      stringifyCourseAttachments([
        { title: "第三部分讲义", url: "https://example.com/part-3.pdf" },
      ]),
      '[\n  {\n    "title": "第三部分讲义",\n    "url": "https://example.com/part-3.pdf"\n  }\n]'
    );
  });
});
