import Link from "next/link";
import { notFound } from "next/navigation";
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
    <div className="space-y-6">
      <nav className="text-sm text-neutral-500">
        <Link href="/" className="hover:underline">
          全部课程
        </Link>{" "}
        / {course.title}
      </nav>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{course.title}</h1>
        <p className="text-neutral-600 dark:text-neutral-400">{course.description}</p>
      </header>

      <ol className="divide-y divide-black/10 overflow-hidden rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/10">
        {course.lessons.map((lesson, i) => {
          const access = lessonAccess(viewer, i === 0);
          return (
            <li key={lesson.id}>
              <Link
                href={`/courses/${course.slug}/${lesson.slug}`}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
              >
                <span className="flex items-center gap-2 text-sm">
                  <span className="text-neutral-400">{i + 1}.</span>
                  {lesson.title}
                </span>
                {access === "full" ? (
                  <span className="text-xs text-emerald-600">
                    {i === 0 && !viewer.inviteValid ? "免费试看" : "可观看"}
                  </span>
                ) : (
                  <span className="text-xs text-neutral-400">🔒 需解锁</span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
