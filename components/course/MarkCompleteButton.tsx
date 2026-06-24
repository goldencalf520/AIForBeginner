"use client";

import { useActionState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { markLessonComplete, type MarkCompleteState } from "@/app/courses/actions";

interface MarkCompleteButtonProps {
  courseSlug: string;
  lessonSlug: string;
  lessonId: string;
  initiallyCompleted: boolean;
}

export function MarkCompleteButton({
  courseSlug,
  lessonSlug,
  lessonId,
  initiallyCompleted,
}: MarkCompleteButtonProps) {
  const [state, action, pending] = useActionState<MarkCompleteState, FormData>(
    markLessonComplete,
    null
  );

  const completed = initiallyCompleted || state?.ok === true;

  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="courseSlug" value={courseSlug} />
      <input type="hidden" name="lessonSlug" value={lessonSlug} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <button
        type="submit"
        disabled={pending || completed}
        className={
          completed
            ? "chip border-success/40 text-success cursor-default"
            : "btn-secondary text-sm"
        }
      >
        {completed ? (
          <>
            <CheckCircle2 className="h-3.5 w-3.5" /> 已完成本节
          </>
        ) : pending ? (
          "保存中…"
        ) : (
          <>
            <Circle className="h-3.5 w-3.5" /> 标记本节已完成
          </>
        )}
      </button>
      {state && !state.ok && (
        <span className="text-xs text-danger">{state.message}</span>
      )}
    </form>
  );
}
