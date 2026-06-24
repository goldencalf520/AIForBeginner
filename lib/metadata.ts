import "server-only";
import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/settings";

/** 拼接「页面标题 · 站点名」格式的 metadata title。 */
export async function buildPageTitle(pageTitle: string): Promise<string> {
  const { siteTitle } = await getSiteConfig();
  return `${pageTitle} · ${siteTitle}`;
}

export function buildCourseMetadata(input: {
  title: string;
  description: string;
  siteTitle: string;
  courseSlug: string;
}): Metadata {
  const pageTitle = `${input.title} · ${input.siteTitle}`;
  const description =
    input.description ||
    `在 ${input.siteTitle} 学习「${input.title}」——面向 AI 小白的实战课程。`;
  const urlPath = `/courses/${input.courseSlug}`;

  return {
    title: pageTitle,
    description,
    openGraph: {
      title: pageTitle,
      description,
      type: "website",
      url: urlPath,
    },
  };
}

export function buildLessonMetadata(input: {
  lessonTitle: string;
  courseTitle: string;
  siteTitle: string;
  courseSlug: string;
  lessonSlug: string;
}): Metadata {
  const pageTitle = `${input.lessonTitle} · ${input.courseTitle} · ${input.siteTitle}`;
  const description = `「${input.courseTitle}」· ${input.lessonTitle} —— ${input.siteTitle} 课程章节。`;
  const urlPath = `/courses/${input.courseSlug}/${input.lessonSlug}`;

  return {
    title: pageTitle,
    description,
    openGraph: {
      title: pageTitle,
      description,
      type: "article",
      url: urlPath,
    },
  };
}
