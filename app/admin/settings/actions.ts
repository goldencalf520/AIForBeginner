"use server";

import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { isAdminViewer } from "@/lib/access";
import { setSettings, SETTING_KEYS, SETTINGS_CACHE_TAG } from "@/lib/settings";
import { seedDemoCourses } from "@/lib/db/demo-data";
import { revalidateCourseContent } from "@/lib/revalidate-courses";
import { isThemeId, DEFAULT_THEME_ID } from "@/lib/themes";

async function assertAdmin() {
  if (!(await isAdminViewer())) throw new Error("forbidden: 需要管理员权限");
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

export type ActionState = { ok: boolean; message: string } | null;

/** 保存站点设置（标题 + 默认主题）。 */
export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await assertAdmin();
  const siteThemeRaw = str(fd, "siteTheme");
  const siteTheme = isThemeId(siteThemeRaw) ? siteThemeRaw : DEFAULT_THEME_ID;
  await setSettings({
    [SETTING_KEYS.siteTitle]: str(fd, "siteTitle"),
    [SETTING_KEYS.siteTheme]: siteTheme,
    // 新主题系统：背景统一走 theme，旧字段重置为 default
    [SETTING_KEYS.bgType]: "default",
    [SETTING_KEYS.bgColor]: "",
    [SETTING_KEYS.bgImageUrl]: "",
  });
  updateTag(SETTINGS_CACHE_TAG);
  revalidatePath("/", "layout");
  return { ok: true, message: "已保存设置" };
}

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
