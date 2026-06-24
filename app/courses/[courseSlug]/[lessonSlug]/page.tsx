import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, PlayCircle } from "lucide-react";
import { getLesson } from "@/lib/db/queries";
import { getViewer, lessonAccess } from "@/lib/access";
import { LessonBody } from "@/components/course/LessonBody";
import { VideoPlayer } from "@/components/course/VideoPlayer";
import { LockedNotice } from "@/components/course/LockedNotice";

export const dynamic = "force-dynamic";

// 单节页：按三级门禁渲染。locked 时绝不下发正文/视频，只渲染上锁占位。
export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}) {
  const { courseSlug, lessonSlug } = await params;
  const [data, viewer] = await Promise.all([
    getLesson(courseSlug, lessonSlug),
    getViewer(),
  ]);
  if (!data) notFound();

  const { course, lesson, isFirstInCourse } = data;
  const access = lessonAccess(viewer, isFirstInCourse);

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <nav className="flex items-center gap-1 text-sm text-text-muted">
        <Link href="/" className="hover:text-text-primary">
          全部课程
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/courses/${course.slug}`} className="hover:text-text-primary">
          {course.title}
        </Link>
      </nav>

      <header className="space-y-3">
        <h1 className="heading-display text-balance text-3xl md:text-4xl">{lesson.title}</h1>
        {isFirstInCourse && !viewer.inviteValid && (
          <span className="chip border-success/40 text-success">
            <PlayCircle className="h-3 w-3" /> 免费试看
          </span>
        )}
      </header>

      {access === "full" ? (
        <>
          {lesson.videoUrl && <VideoPlayer src={lesson.videoUrl} title={lesson.title} />}
          <LessonBody markdown={lesson.bodyMd || "（本节正文待补充）"} />
        </>
      ) : (
        <LockedNotice viewer={viewer} />
      )}
    </article>
  );
}
