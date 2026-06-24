import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronRight, Lock, PlayCircle } from "lucide-react";
import { getCourseBySlug } from "@/lib/db/queries";
import { getViewer, lessonAccess } from "@/lib/access";

export const dynamic = "force-dynamic";

// 课程详情：节列表 + 试看/加锁标记。大纲对所有人可见。
export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await params;
  const [course, viewer] = await Promise.all([getCourseBySlug(courseSlug), getViewer()]);
  if (!course) notFound();

  return (
    <div className="space-y-8">
      <nav className="flex items-center gap-1 text-sm text-text-muted">
        <Link href="/" className="hover:text-text-primary">
          全部课程
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-text-secondary">{course.title}</span>
      </nav>

      <header className="space-y-3">
        <h1 className="heading-display text-balance text-4xl md:text-5xl">{course.title}</h1>
        <p className="max-w-2xl text-text-secondary">{course.description}</p>
        <div className="chip text-text-secondary">{course.lessons.length} 节</div>
      </header>

      <ol className="glass-card divide-y divide-border overflow-hidden">
        {course.lessons.map((lesson, i) => {
          const access = lessonAccess(viewer, i === 0);
          return (
            <li key={lesson.id}>
              <Link
                href={`/courses/${course.slug}/${lesson.slug}`}
                className="group flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-card-hover"
              >
                <span className="flex items-center gap-3 text-sm">
                  <span className="font-mono text-xs text-text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="group-hover:text-primary">{lesson.title}</span>
                </span>
                {access === "full" ? (
                  i === 0 && !viewer.inviteValid ? (
                    <span className="chip border-success/40 text-success">
                      <PlayCircle className="h-3 w-3" /> 免费试看
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" /> 可观看
                    </span>
                  )
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                    <Lock className="h-3.5 w-3.5" /> 需解锁
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
