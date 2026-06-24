import "server-only";
import { revalidatePath } from "next/cache";
import { getCourseOutline } from "@/lib/db/queries";

/** 内容变更后刷新首页、管理后台及全部课程/单节页。 */
export async function revalidateCourseContent(): Promise<void> {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/settings");

  const courses = await getCourseOutline();
  for (const course of courses) {
    revalidatePath(`/courses/${course.slug}`);
    for (const lesson of course.lessons) {
      revalidatePath(`/courses/${course.slug}/${lesson.slug}`);
    }
  }
}
