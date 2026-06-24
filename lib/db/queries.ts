import { asc, eq } from "drizzle-orm";
import { db, schema } from "./index";
import type { Course, Lesson } from "./schema";

const { courses, lessons } = schema;

export interface CourseWithLessons extends Course {
  lessons: Lesson[];
}

/** 全部课程（按 sortOrder）含各自的节，用于首页大纲。 */
export async function getCourseOutline(): Promise<CourseWithLessons[]> {
  const allCourses = await db.select().from(courses).orderBy(asc(courses.sortOrder));
  const allLessons = await db.select().from(lessons).orderBy(asc(lessons.sortOrder));
  return allCourses.map((c) => ({
    ...c,
    lessons: allLessons.filter((l) => l.courseId === c.id),
  }));
}

/** 单门课（按 slug）含其全部节（按 sortOrder）。 */
export async function getCourseBySlug(slug: string): Promise<CourseWithLessons | null> {
  const [course] = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  if (!course) return null;
  const courseLessons = await db
    .select()
    .from(lessons)
    .where(eq(lessons.courseId, course.id))
    .orderBy(asc(lessons.sortOrder));
  return { ...course, lessons: courseLessons };
}

/** 取单节，并标注它是否是本课第一节（sortOrder 最小），以及上/下一节导航。 */
export async function getLesson(
  courseSlug: string,
  lessonSlug: string
): Promise<{
  course: CourseWithLessons;
  lesson: Lesson;
  isFirstInCourse: boolean;
  lessonIndex: number;
  totalLessons: number;
  prev: Pick<Lesson, "slug" | "title"> | null;
  next: Pick<Lesson, "slug" | "title"> | null;
} | null> {
  const course = await getCourseBySlug(courseSlug);
  if (!course || course.lessons.length === 0) return null;
  const idx = course.lessons.findIndex((l) => l.slug === lessonSlug);
  if (idx === -1) return null;
  const prevLesson = idx > 0 ? course.lessons[idx - 1] : null;
  const nextLesson = idx < course.lessons.length - 1 ? course.lessons[idx + 1] : null;
  return {
    course,
    lesson: course.lessons[idx],
    isFirstInCourse: idx === 0,
    lessonIndex: idx,
    totalLessons: course.lessons.length,
    prev: prevLesson ? { slug: prevLesson.slug, title: prevLesson.title } : null,
    next: nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : null,
  };
}
