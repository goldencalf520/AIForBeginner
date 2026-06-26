import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getInviteGuard } from "@/lib/auth/invite-guard-client";
import { isAuthEnabled, SESSION_COOKIE } from "@/lib/auth/config";
import { isAdminEmail } from "@/lib/access-rules";

export type { LessonAccess, LessonBadge } from "@/lib/access-rules";
export { lessonAccess, lessonBadge, isAdminEmail } from "@/lib/access-rules";

// 三级访问门禁的服务端判定。cookie 可被伪造，故付费内容一律在服务端用 SDK 复核，
// 不信任 afb_invite_bound cookie（那只是给 middleware/UI 的提示）。

export interface Viewer {
  loggedIn: boolean;
  email: string | null;
  /** 鉴权平台产品用户 id（用于学习进度等）。 */
  userId: string | null;
  /** 已绑定且当前有效的邀请码。 */
  inviteValid: boolean;
  /** 平台短暂不可达（按既有策略不踢人，但也不解锁全部）。 */
  platformUnavailable?: boolean;
}

const ANON: Viewer = { loggedIn: false, email: null, userId: null, inviteValid: false };

/**
 * 读取当前访问者的鉴权状态。无 cookie / 关闭鉴权时返回未登录态。
 * 用 React cache 包裹：同一次请求内（layout header + page）只打一次平台。
 */
export const getViewer = cache(async function getViewer(): Promise<Viewer> {
  // 本地裸跑（AUTH_ENABLED=0 或无凭据）：当作完整权限，方便开发。
  if (!isAuthEnabled()) {
    return { loggedIn: true, email: null, userId: "dev-user", inviteValid: true };
  }

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return ANON;

  try {
    const guard = getInviteGuard();
    const { user } = await guard.getCurrentUser(token);
    if (!user) return ANON;

    // 没绑码 → 登录但无有效邀请码（试看档）。
    if (!user.code) {
      return { loggedIn: true, email: user.email, userId: user.id, inviteValid: false };
    }

    const result = await guard.verify({ code: user.code, externalUser: user.id });

    // 平台短暂不可达：维持登录态、不解锁付费内容（安全优先），也不踢人。
    if (!result.valid && result.reason === "platform_unavailable") {
      return {
        loggedIn: true,
        email: user.email,
        userId: user.id,
        inviteValid: false,
        platformUnavailable: true,
      };
    }

    return {
      loggedIn: true,
      email: user.email,
      userId: user.id,
      inviteValid: result.valid,
    };
  } catch {
    // token 失效 / 平台报错：当作未登录（页面会引导去登录）。
    return ANON;
  }
});

/**
 * 当前访问者是否有权进入管理后台。
 * 本地裸跑（关闭鉴权）放行，便于开发；线上必须 email 命中 ADMIN_EMAILS。
 */
export async function isAdminViewer(): Promise<boolean> {
  if (!isAuthEnabled()) return true;
  const viewer = await getViewer();
  return isAdminEmail(viewer.email);
}
