// 纯函数门禁规则（无 server-only / 无 IO），供 access.ts 与单元测试共用。
export interface AccessViewer {
  loggedIn: boolean;
  inviteValid: boolean;
}

export type LessonAccess = "full" | "locked";

/**
 * 单节的可见性：
 *   - 已绑有效邀请码 → full（全部解锁）
 *   - 已登录但无邀请码 → 仅每门课第一节 full，其余 locked（试看档）
 *   - 未登录 → 一律 locked（只能看大纲）
 */
export function lessonAccess(viewer: AccessViewer, isFirstInCourse: boolean): LessonAccess {
  if (viewer.inviteValid) return "full";
  if (viewer.loggedIn && isFirstInCourse) return "full";
  return "locked";
}

/** 是否是管理员（ADMIN_EMAILS 白名单，逗号分隔）。 */
export function isAdminEmail(
  email: string | null | undefined,
  adminEmailsEnv = process.env.ADMIN_EMAILS ?? ""
): boolean {
  if (!email) return false;
  const list = adminEmailsEnv
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}
