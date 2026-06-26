import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { CourseWithLessons } from "@/lib/db/queries";

/** 课程 / 单节页顶栏：全部课程 → 分类（若有）→ 课程 → 可选当前节 */
export function CourseBreadcrumb({
  course,
  lessonTitle,
}: {
  course: CourseWithLessons;
  /** 传入时在末尾显示节标题；课程页不传 */
  lessonTitle?: string;
}) {
  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm text-text-muted">
      <Link href="/" className="hover:text-text-primary">
        全部课程
      </Link>
      {course.category && (
        <>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/#category-${course.category.slug}`} className="hover:text-text-primary">
            {course.category.title}
          </Link>
        </>
      )}
      <ChevronRight className="h-3.5 w-3.5" />
      {lessonTitle ? (
        <>
          <Link href={`/courses/${course.slug}`} className="hover:text-text-primary">
            {course.title}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-text-secondary">{lessonTitle}</span>
        </>
      ) : (
        <span className="text-text-secondary">{course.title}</span>
      )}
    </nav>
  );
}
