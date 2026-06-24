import Link from "next/link";
import { notFound } from "next/navigation";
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
    <article className="space-y-6">
      <nav className="text-sm text-neutral-500">
        <Link href="/" className="hover:underline">
          全部课程
        </Link>{" "}
        /{" "}
        <Link href={`/courses/${course.slug}`} className="hover:underline">
          {course.title}
        </Link>
      </nav>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{lesson.title}</h1>
        {isFirstInCourse && !viewer.inviteValid && (
          <span className="inline-block rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600">
            免费试看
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
