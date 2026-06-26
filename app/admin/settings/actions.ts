"use server";

import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { isAdminViewer } from "@/lib/access";
import { setSettings, SETTING_KEYS, SETTINGS_CACHE_TAG, type BgType } from "@/lib/settings";
import { seedDemoCourses } from "@/lib/db/demo-data";
import { revalidateCourseContent } from "@/lib/revalidate-courses";

async function assertAdmin() {
  if (!(await isAdminViewer())) throw new Error("forbidden: 需要管理员权限");
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

export type ActionState = { ok: boolean; message: string } | null;

/** 保存外观设置（站点标题、背景）。 */
export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await assertAdmin();
  const bgType = str(fd, "bgType") as BgType;
  await setSettings({
    [SETTING_KEYS.siteTitle]: str(fd, "siteTitle"),
    [SETTING_KEYS.bgType]: ["default", "color", "image"].includes(bgType) ? bgType : "default",
    [SETTING_KEYS.bgColor]: str(fd, "bgColor") || "#0a0a0a",
    [SETTING_KEYS.bgImageUrl]: str(fd, "bgImageUrl"),
  });
  updateTag(SETTINGS_CACHE_TAG); // 失效站点设置数据缓存
  revalidatePath("/", "layout"); // 背景在根布局，刷新整站
  return { ok: true, message: "已保存设置" };
}

/** 一键生成/重置演示数据。⚠️ 会清空现有课程内容。 */
export async function runSeed(_prev: ActionState, _fd: FormData): Promise<ActionState> {
  await assertAdmin();
  try {
    const { courses, lessons } = await seedDemoCourses(db);
    revalidatePath("/", "layout");
    await revalidateCourseContent();
    return { ok: true, message: `已生成演示数据：${courses} 门课 / ${lessons} 节` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "生成失败" };
  }
}
