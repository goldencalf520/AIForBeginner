import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface LessonNavProps {
  courseSlug: string;
  lessonIndex: number;
  totalLessons: number;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}

export function LessonNav({ courseSlug, lessonIndex, totalLessons, prev, next }: LessonNavProps) {
  return (
    <nav
      className="flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-stretch sm:justify-between"
      aria-label="章节导航"
    >
      <p className="text-center text-xs text-text-muted sm:order-2 sm:self-center">
        第 {lessonIndex + 1} / {totalLessons} 节
      </p>

      {prev ? (
        <Link
          href={`/courses/${courseSlug}/${prev.slug}`}
          className="group flex flex-1 items-center gap-2 rounded-xl border border-border bg-card/60 px-4 py-3 text-sm transition-colors hover:border-primary/40 hover:bg-card-hover sm:max-w-[45%]"
        >
          <ChevronLeft className="h-4 w-4 shrink-0 text-text-muted group-hover:text-primary" />
          <span className="min-w-0">
            <span className="block text-xs text-text-muted">上一节</span>
            <span className="block truncate font-medium text-text-primary group-hover:text-primary">
              {prev.title}
            </span>
          </span>
        </Link>
      ) : (
        <div className="hidden flex-1 sm:block sm:max-w-[45%]" aria-hidden />
      )}

      {next ? (
        <Link
          href={`/courses/${courseSlug}/${next.slug}`}
          className="group flex flex-1 items-center justify-end gap-2 rounded-xl border border-border bg-card/60 px-4 py-3 text-sm transition-colors hover:border-primary/40 hover:bg-card-hover sm:max-w-[45%]"
        >
          <span className="min-w-0 text-right">
            <span className="block text-xs text-text-muted">下一节</span>
            <span className="block truncate font-medium text-text-primary group-hover:text-primary">
              {next.title}
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-text-muted group-hover:text-primary" />
        </Link>
      ) : (
        <Link
          href={`/courses/${courseSlug}`}
          className="group flex flex-1 items-center justify-end gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-sm transition-colors hover:border-primary/40 hover:bg-card-hover sm:max-w-[45%]"
        >
          <span className="text-text-secondary group-hover:text-primary">返回课程目录</span>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </Link>
      )}
    </nav>
  );
}
