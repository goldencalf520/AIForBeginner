/** 正文里「图文笔记」段落的二级标题（与 seed / sync 脚本保持一致）。 */
export const NOTE_GALLERY_HEADING = /^##\s+图文笔记\s*$/m;

export interface SplitLessonMarkdown {
  hasNotes: boolean;
  introMarkdown: string;
  notesMarkdown: string;
}

/** 将正文拆成「课程介绍」与「图文笔记」两段；无图文笔记时 hasNotes=false。 */
export function splitLessonMarkdown(body: string): SplitLessonMarkdown {
  const source = String(body ?? "").trim();
  if (!source) {
    return { hasNotes: false, introMarkdown: "", notesMarkdown: "" };
  }

  const match = NOTE_GALLERY_HEADING.exec(source);
  if (!match) {
    return { hasNotes: false, introMarkdown: source, notesMarkdown: "" };
  }

  const start = match.index;
  const afterHeadingIndex = match.index + match[0].length;
  const nextHeading = /^##\s+(?!图文笔记\s*$).+$/gm;
  nextHeading.lastIndex = afterHeadingIndex;
  const next = nextHeading.exec(source);
  const end = next ? next.index : source.length;

  const before = source.slice(0, start).trimEnd();
  const gallery = source.slice(start, end).trim();
  const after = source.slice(end).trimStart();
  const introMarkdown = [before, after].filter(Boolean).join("\n\n");

  return {
    hasNotes: Boolean(gallery),
    introMarkdown,
    notesMarkdown: gallery,
  };
}
