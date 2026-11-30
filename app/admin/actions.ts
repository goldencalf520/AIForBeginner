"use server";

import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { isAdminViewer } from "@/lib/access";
import { revalidateCourseContent } from "@/lib/revalidate-courses";
import { parseCourseAttachments } from "@/lib/course-attachments";

const { courses, lessons } = schema;

async function assertAdmin() {
  if (!(await isAdminViewer())) {
    throw new Error("forbidden: 需要管理员权限");
  }
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}
function num(fd: FormData, key: string, fallback = 0): number {
  const v = Number(fd.get(key));
  return Number.isFinite(v) ? v : fallback;
}

function categoryId(fd: FormData): string | null {
  const v = str(fd, "categoryId");
  return v || null;
}

function attachmentsJson(fd: FormData) {
  return parseCourseAttachments(str(fd, "attachmentsJson"));
}

export async function createCourse(fd: FormData) {
  await assertAdmin();
  await db.insert(courses).values({
    slug: str(fd, "slug"),
    title: str(fd, "title"),
    description: str(fd, "description"),
    attachmentsJson: attachmentsJson(fd),
    sortOrder: num(fd, "sortOrder"),
    categoryId: categoryId(fd),
  });
  await revalidateCourseContent();
}

export async function updateCourse(fd: FormData) {
  await assertAdmin();
  const id = str(fd, "id");
  await db
    .update(courses)
    .set({
      slug: str(fd, "slug"),
      title: str(fd, "title"),
      description: str(fd, "description"),
      attachmentsJson: attachmentsJson(fd),
      sortOrder: num(fd, "sortOrder"),
      categoryId: categoryId(fd),
    })
    .where(eq(courses.id, id));
  await revalidateCourseContent();
}

export async function deleteCourse(fd: FormData) {
  await assertAdmin();
  await db.delete(courses).where(eq(courses.id, str(fd, "id"))); // 级联删 lessons
  await revalidateCourseContent();
}

export async function createLesson(fd: FormData) {
  await assertAdmin();
  await db.insert(lessons).values({
    courseId: str(fd, "courseId"),
    slug: str(fd, "slug"),
    title: str(fd, "title"),
    bodyMd: str(fd, "bodyMd"),
    videoUrl: str(fd, "videoUrl") || null,
    sortOrder: num(fd, "sortOrder"),
    durationSec: fd.get("durationSec") ? num(fd, "durationSec") : null,
  });
  await revalidateCourseContent();
}

export async function updateLesson(fd: FormData) {
  await assertAdmin();
  const id = str(fd, "id");
  await db
    .update(lessons)
    .set({
      slug: str(fd, "slug"),
      title: str(fd, "title"),
      bodyMd: str(fd, "bodyMd"),
      videoUrl: str(fd, "videoUrl") || null,
      sortOrder: num(fd, "sortOrder"),
      durationSec: fd.get("durationSec") ? num(fd, "durationSec") : null,
    })
    .where(eq(lessons.id, id));
  await revalidateCourseContent();
}

export async function deleteLesson(fd: FormData) {
  await assertAdmin();
  await db.delete(lessons).where(eq(lessons.id, str(fd, "id")));
  await revalidateCourseContent();
}
