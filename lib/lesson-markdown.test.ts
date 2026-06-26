import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { splitLessonMarkdown } from "./lesson-markdown";

describe("splitLessonMarkdown", () => {
  it("returns hasNotes=false when body has no gallery section", () => {
    const body = "## 这节你会学到\n\n- A";
    const result = splitLessonMarkdown(body);
    assert.equal(result.hasNotes, false);
    assert.equal(result.introMarkdown, body);
    assert.equal(result.notesMarkdown, "");
  });

  it("splits gallery from intro content before and after the section", () => {
    const body = [
      "## 这节你会学到",
      "- A",
      "",
      "## 图文笔记",
      "",
      "以下为课程原文笔记截图，可与下方整理正文对照阅读。",
      "",
      "![笔记第 1 页](/courses/x/y/page-1.png)",
      "",
      "## 课前概述",
      "",
      "keep me",
    ].join("\n");

    const result = splitLessonMarkdown(body);

    assert.equal(result.hasNotes, true);
    assert.match(result.introMarkdown, /## 这节你会学到/);
    assert.match(result.introMarkdown, /## 课前概述/);
    assert.match(result.introMarkdown, /keep me/);
    assert.doesNotMatch(result.introMarkdown, /图文笔记/);
    assert.match(result.notesMarkdown, /^## 图文笔记/);
    assert.match(result.notesMarkdown, /page-1\.png/);
  });
});
