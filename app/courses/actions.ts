"use server";

import { revalidatePath } from "next/cache";
import { getLesson } from "@/lib/db/queries";
import { getViewer, lessonAccess } from "@/lib/access";
import { markLessonCompleted } from "@/lib/db/progress";

export type MarkCompleteState = { ok: boolean; message: string } | null;

/** 标记当前用户已完成某节（须已登录且对该节有 full 访问权限）。 */
export async function markLessonComplete(
  _prev: MarkCompleteState,
  formData: FormData
): Promise<MarkCompleteState> {
  const courseSlug = String(formData.get("courseSlug") ?? "").trim();
  const lessonSlug = String(formData.get("lessonSlug") ?? "").trim();
  const lessonId = String(formData.get("lessonId") ?? "").trim();

  if (!courseSlug || !lessonSlug || !lessonId) {
    return { ok: false, message: "参数无效" };
  }

  const [viewer, data] = await Promise.all([
    getViewer(),
    getLesson(courseSlug, lessonSlug),
  ]);

  if (!viewer.loggedIn || !viewer.userId) {
    return { ok: false, message: "请先登录" };
  }

  if (!data || data.lesson.id !== lessonId) {
    return { ok: false, message: "章节不存在" };
  }

  const access = lessonAccess(viewer, data.isFirstInCourse);
  if (access !== "full") {
    return { ok: false, message: "当前章节未解锁" };
  }

  await markLessonCompleted(viewer.userId, lessonId);

  revalidatePath(`/courses/${courseSlug}`);
  revalidatePath(`/courses/${courseSlug}/${lessonSlug}`);

  return { ok: true, message: "已标记为完成" };
}
