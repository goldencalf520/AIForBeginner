import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db, schema } from "./index";
import type { Course, Lesson } from "./schema";

const { courses, lessons } = schema;

/** 课程内容数据缓存的统一 tag。内容变更后用 revalidateTag 失效。 */
export const COURSES_CACHE_TAG = "courses";

/** 大纲/列表场景所需的轻量节字段（不含正文 bodyMd / 视频 videoUrl）。 */
export type LessonSummary = Pick<Lesson, "id" | "courseId" | "slug" | "title" | "sortOrder">;

// 大纲只取标题相关列：避免把每节的完整 Markdown 正文都从库里拉回首页/课程页。
const lessonSummaryCols = {
  id: lessons.id,
  courseId: lessons.courseId,
  slug: lessons.slug,
  title: lessons.title,
  sortOrder: lessons.sortOrder,
} as const;

export interface CourseWithLessons extends Course {
  lessons: LessonSummary[];
}

export interface CourseWithFullLessons extends Course {
  lessons: Lesson[];
}

/** 全部课程（按 sortOrder）含各自的节标题，用于首页大纲。按 tag 缓存。 */
export const getCourseOutline = unstable_cache(
  async (): Promise<CourseWithLessons[]> => {
    const allCourses = await db.select().from(courses).orderBy(asc(courses.sortOrder));
    const allLessons = await db
      .select(lessonSummaryCols)
      .from(lessons)
      .orderBy(asc(lessons.sortOrder));
    return allCourses.map((c) => ({
      ...c,
      lessons: allLessons.filter((l) => l.courseId === c.id),
    }));
  },
  ["course-outline"],
  { tags: [COURSES_CACHE_TAG] }
);

/** 全部课程含各节完整字段（含正文/视频），仅供管理后台编辑表单使用。 */
export async function getCourseOutlineFull(): Promise<CourseWithFullLessons[]> {
  const allCourses = await db.select().from(courses).orderBy(asc(courses.sortOrder));
  const allLessons = await db.select().from(lessons).orderBy(asc(lessons.sortOrder));
  return allCourses.map((c) => ({
    ...c,
    lessons: allLessons.filter((l) => l.courseId === c.id),
  }));
}

/** 单门课（按 slug）含其全部节标题（不含正文）。按 tag 缓存。 */
export const getCourseBySlug = unstable_cache(
  async (slug: string): Promise<CourseWithLessons | null> => {
    const [course] = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
    if (!course) return null;
    const courseLessons = await db
      .select(lessonSummaryCols)
      .from(lessons)
      .where(eq(lessons.courseId, course.id))
      .orderBy(asc(lessons.sortOrder));
    return { ...course, lessons: courseLessons };
  },
  ["course-by-slug"],
  { tags: [COURSES_CACHE_TAG] }
);

/** 取单节完整正文（含 bodyMd / 视频）。按 tag 缓存（按 lessonId 区分键）。 */
const getFullLessonById = unstable_cache(
  async (lessonId: string): Promise<Lesson | null> => {
    const [row] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
    return row ?? null;
  },
  ["full-lesson"],
  { tags: [COURSES_CACHE_TAG] }
);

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
  // 先用轻量大纲定位本节并算出上/下节（只需 slug/title），再单独取本节完整正文。
  const course = await getCourseBySlug(courseSlug);
  if (!course || course.lessons.length === 0) return null;
  const idx = course.lessons.findIndex((l) => l.slug === lessonSlug);
  if (idx === -1) return null;

  const lesson = await getFullLessonById(course.lessons[idx].id);
  if (!lesson) return null;

  const prevLesson = idx > 0 ? course.lessons[idx - 1] : null;
  const nextLesson = idx < course.lessons.length - 1 ? course.lessons[idx + 1] : null;
  return {
    course,
    lesson,
    isFirstInCourse: idx === 0,
    lessonIndex: idx,
    totalLessons: course.lessons.length,
    prev: prevLesson ? { slug: prevLesson.slug, title: prevLesson.title } : null,
    next: nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : null,
  };
}
