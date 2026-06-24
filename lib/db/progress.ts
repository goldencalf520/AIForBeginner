import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "./index";

const { lessonProgress } = schema;

/** 查询用户在某门课下已完成的 lesson id 集合。 */
export async function getCompletedLessonIds(
  userId: string,
  lessonIds: string[]
): Promise<Set<string>> {
  if (lessonIds.length === 0) return new Set();
  const rows = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(
      and(eq(lessonProgress.userId, userId), inArray(lessonProgress.lessonId, lessonIds))
    );
  return new Set(rows.map((r) => r.lessonId));
}

/** 标记单节已完成（幂等）。 */
export async function markLessonCompleted(userId: string, lessonId: string): Promise<void> {
  await db
    .insert(lessonProgress)
    .values({ userId, lessonId })
    .onConflictDoNothing({
      target: [lessonProgress.userId, lessonProgress.lessonId],
    });
}

/** 查询单节是否已完成。 */
export async function isLessonCompleted(userId: string, lessonId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: lessonProgress.id })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
    .limit(1);
  return Boolean(row);
}
