import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  buildNoteGalleryMarkdown,
  matchVideoFilesToLessons,
  replaceNoteGallerySection,
  sortNotePages,
} from "./sync-course-assets.mjs";

describe("sync-course-assets helpers", () => {
  it("matches numbered local videos to lessons by sort order", () => {
    const lessons = [
      { slug: "first-capital", title: "打工人如何积累第一桶金？", sortOrder: 1 },
      { slug: "wake-up-dream", title: "你从梦中醒来了吗？", sortOrder: 2 },
      { slug: "learn-work-earn", title: "学习工作和赚钱的正确方法", sortOrder: 3 },
    ];
    const files = [
      "/course/3学习工作和赚钱的正确方法.MOV",
      "/course/README.txt",
      "/course/1打工人如何积累第一桶金.MOV",
      "/course/2你从梦中醒来了吗.mp4",
    ];

    const matches = matchVideoFilesToLessons(lessons, files);

    assert.equal(matches.get("first-capital"), "/course/1打工人如何积累第一桶金.MOV");
    assert.equal(matches.get("wake-up-dream"), "/course/2你从梦中醒来了吗.mp4");
    assert.equal(matches.get("learn-work-earn"), "/course/3学习工作和赚钱的正确方法.MOV");
  });

  it("sorts note pages by page number and ignores unrelated files", () => {
    const pages = sortNotePages([
      "page-10.png",
      ".DS_Store",
      "page-2.jpg",
      "cover.png",
      "page-1.png",
    ]);

    assert.deepEqual(pages, [
      { number: 1, fileName: "page-1.png" },
      { number: 2, fileName: "page-2.jpg" },
      { number: 10, fileName: "page-10.png" },
    ]);
  });

  it("builds markdown for note images using public course paths", () => {
    const markdown = buildNoteGalleryMarkdown("work-to-wealth", "first-capital", [
      { number: 1, fileName: "page-1.png" },
      { number: 2, fileName: "page-2.jpg" },
    ]);

    assert.equal(
      markdown,
      [
        "## 图文笔记",
        "",
        "以下为课程原文笔记截图，可与下方整理正文对照阅读。",
        "",
        "![笔记第 1 页](/courses/work-to-wealth/first-capital/page-1.png)",
        "",
        "![笔记第 2 页](/courses/work-to-wealth/first-capital/page-2.jpg)",
      ].join("\n")
    );
  });

  it("replaces only the note gallery section and preserves the rest of the lesson body", () => {
    const body = [
      "## 这节你会学到",
      "- A",
      "",
      "## 图文笔记",
      "",
      "old note",
      "",
      "## 课程介绍",
      "",
      "keep me",
    ].join("\n");
    const gallery = buildNoteGalleryMarkdown("work-to-wealth", "first-capital", [
      { number: 1, fileName: "page-1.png" },
    ]);

    const updated = replaceNoteGallerySection(body, gallery);

    assert.match(updated, /## 这节你会学到\n- A/);
    assert.match(updated, /!\[笔记第 1 页]\(\/courses\/work-to-wealth\/first-capital\/page-1\.png\)/);
    assert.match(updated, /## 课程介绍\n\nkeep me/);
    assert.doesNotMatch(updated, /old note/);
  });

  it("appends the note gallery when the lesson has no existing note section", () => {
    const body = "## 这节你会学到\n- A";
    const gallery = "## 图文笔记\n\nnotes";

    assert.equal(replaceNoteGallerySection(body, gallery), `${body}\n\n${gallery}`);
  });
});
