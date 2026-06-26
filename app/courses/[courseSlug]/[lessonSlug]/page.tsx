import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, PlayCircle } from "lucide-react";
import { getLesson } from "@/lib/db/queries";
import { getViewer, lessonAccess } from "@/lib/access";
import { isLessonCompleted } from "@/lib/db/progress";
import { getSiteConfig } from "@/lib/settings";
import { buildLessonMetadata } from "@/lib/metadata";
import { getPlayableVideoUrl } from "@/lib/blob-video-url";
import { LessonContentTabs } from "@/components/course/LessonContentTabs";
import { VideoPlayer } from "@/components/course/VideoPlayer";
import { VideoPlaceholder } from "@/components/course/VideoPlaceholder";
import { LockedNotice } from "@/components/course/LockedNotice";
import { LessonNav } from "@/components/course/LessonNav";
import { MarkCompleteButton } from "@/components/course/MarkCompleteButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}): Promise<Metadata> {
  const { courseSlug, lessonSlug } = await params;
  const [data, { siteTitle }] = await Promise.all([
    getLesson(courseSlug, lessonSlug),
    getSiteConfig(),
  ]);
  if (!data) return { title: "章节未找到" };
  return buildLessonMetadata({
    lessonTitle: data.lesson.title,
    courseTitle: data.course.title,
    siteTitle,
    courseSlug: data.course.slug,
    lessonSlug: data.lesson.slug,
  });
}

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

  const { course, lesson, isFirstInCourse, prev, next, lessonIndex, totalLessons } = data;
  const access = lessonAccess(viewer, isFirstInCourse);
  const completed =
    viewer.userId && access === "full"
      ? await isLessonCompleted(viewer.userId, lesson.id)
      : false;
  const videoUrl =
    access === "full" && lesson.videoUrl
      ? await getPlayableVideoUrl(lesson.videoUrl)
      : null;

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
          {videoUrl ? (
            <VideoPlayer src={videoUrl} title={lesson.title} />
          ) : (
            <VideoPlaceholder />
          )}
          <LessonContentTabs markdown={lesson.bodyMd || "（本节正文待补充）"} />
          {viewer.loggedIn && viewer.userId && (
            <MarkCompleteButton
              courseSlug={course.slug}
              lessonSlug={lesson.slug}
              lessonId={lesson.id}
              initiallyCompleted={completed}
            />
          )}
        </>
      ) : (
        <LockedNotice viewer={viewer} />
      )}

      <LessonNav
        courseSlug={course.slug}
        lessonIndex={lessonIndex}
        totalLessons={totalLessons}
        prev={prev}
        next={next}
      />
    </article>
  );
}
