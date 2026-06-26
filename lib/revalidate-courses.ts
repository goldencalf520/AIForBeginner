import "server-only";
import { updateTag } from "next/cache";
import { COURSES_CACHE_TAG } from "@/lib/db/queries";

/**
 * 内容变更后失效课程数据缓存。首页大纲 / 课程页 / 单节页的数据查询共用同一 tag，
 * 失效后下次请求即读到最新内容（页面本身为 force-dynamic，按请求重渲染）。
 * 仅在 Server Action 中调用（updateTag 提供 read-your-own-writes 语义）。
 */
export async function revalidateCourseContent(): Promise<void> {
  updateTag(COURSES_CACHE_TAG);
}
