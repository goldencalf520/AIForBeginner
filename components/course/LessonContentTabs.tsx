"use client";

import { useState, type ReactNode } from "react";
import { BookOpen, Images } from "lucide-react";
import { splitLessonMarkdown } from "@/lib/lesson-markdown";
import { LessonBody } from "@/components/course/LessonBody";

type ContentTab = "intro" | "notes";

export function LessonContentTabs({ markdown }: { markdown: string }) {
  const content = markdown || "（本节正文待补充）";
  const { hasNotes, introMarkdown, notesMarkdown } = splitLessonMarkdown(content);
  const [tab, setTab] = useState<ContentTab>("intro");

  if (!hasNotes) {
    return <LessonBody markdown={content} />;
  }

  const intro = introMarkdown || "（本节介绍待补充）";

  return (
    <div className="space-y-5">
      <div
        className="grid grid-cols-2 gap-2 sm:max-w-md"
        role="tablist"
        aria-label="课程内容切换"
      >
        <TabButton
          active={tab === "intro"}
          onClick={() => setTab("intro")}
          icon={<BookOpen className="h-4 w-4" />}
          label="课程介绍"
        />
        <TabButton
          active={tab === "notes"}
          onClick={() => setTab("notes")}
          icon={<Images className="h-4 w-4" />}
          label="图文笔记"
        />
      </div>

      <div role="tabpanel" aria-label={tab === "intro" ? "课程介绍" : "图文笔记"}>
        <LessonBody markdown={tab === "intro" ? intro : notesMarkdown} />
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
        active
          ? "border-primary/60 bg-primary/10 text-text-primary ring-1 ring-primary/20"
          : "border-border text-text-secondary hover:border-primary/30 hover:bg-card-hover"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
