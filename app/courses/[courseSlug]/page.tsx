import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Lock, PlayCircle } from "lucide-react";
import { getCourseBySlug } from "@/lib/db/queries";
import { getViewer, lessonAccess, lessonBadge } from "@/lib/access";
import { getCompletedLessonIds } from "@/lib/db/progress";
import { getSiteConfig } from "@/lib/settings";
import { buildCourseMetadata } from "@/lib/metadata";
import { parseCourseAttachments } from "@/lib/course-attachments";
import { getPlayableVideoUrl } from "@/lib/blob-video-url";
import { CourseBreadcrumb } from "@/components/course/CourseBreadcrumb";
import { CourseAttachments } from "@/components/course/CourseAttachments";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}): Promise<Metadata> {
  const { courseSlug } = await params;
  const [course, { siteTitle }] = await Promise.all([
    getCourseBySlug(courseSlug),
    getSiteConfig(),
  ]);
  if (!course) return { title: "课程未找到" };
  return buildCourseMetadata({
    title: course.title,
    description: course.description,
    siteTitle,
    courseSlug: course.slug,
  });
}

// 课程详情：节列表 + 试看/加锁标记。大纲对所有人可见。
export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await params;
  const [course, viewer] = await Promise.all([getCourseBySlug(courseSlug), getViewer()]);
  if (!course) notFound();

  const completedIds =
    viewer.userId && viewer.loggedIn
      ? await getCompletedLessonIds(
          viewer.userId,
          course.lessons.map((l) => l.id)
        )
      : new Set<string>();

  let accessibleCount = 0;
  let completedAccessible = 0;
  course.lessons.forEach((l, i) => {
    if (lessonAccess(viewer, i === 0) !== "full") return;
    accessibleCount++;
    if (completedIds.has(l.id)) completedAccessible++;
  });
  const rawAttachments = parseCourseAttachments(course.attachmentsJson);
  const attachmentLinks = viewer.inviteValid
    ? await Promise.all(
        rawAttachments.map(async (attachment) => ({
          ...attachment,
          href: await getPlayableVideoUrl(attachment.url),
        }))
      )
    : rawAttachments;

  return (
    <div className="space-y-8">
      <CourseBreadcrumb course={course} />

      <header className="space-y-3">
        <h1 className="heading-display text-balance text-4xl md:text-5xl">{course.title}</h1>
        <p className="max-w-2xl text-text-secondary">{course.description}</p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="chip text-text-secondary">{course.lessons.length} 节</div>
          {viewer.loggedIn && accessibleCount > 0 && (
            <div className="chip border-success/30 text-success">
              已完成 {completedAccessible}/{accessibleCount}
            </div>
          )}
        </div>
      </header>

      <CourseAttachments attachments={attachmentLinks} unlocked={viewer.inviteValid} />

      <ol className="glass-card divide-y divide-border overflow-hidden">
        {course.lessons.map((lesson, i) => {
          const badge = lessonBadge(viewer, i === 0);
          const done = completedIds.has(lesson.id);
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
                  {done && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-label="已完成" />
                  )}
                </span>
                {badge === "trial" ? (
                  <span className="chip border-success/40 text-success">
                    <PlayCircle className="h-3 w-3" /> 免费试看
                  </span>
                ) : badge === "watchable" ? (
                  <span className="inline-flex items-center gap-1 text-xs text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" /> 可观看
                  </span>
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
