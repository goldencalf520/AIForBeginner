import { NextResponse, type NextRequest } from "next/server";
import { isAuthEnabled, SESSION_COOKIE } from "@/lib/auth/config";

// 课程平台是「公开可浏览大纲」的：首页 / 课程页对所有人开放，真正的三级内容门禁
// 在各页面 server component 里用 lib/access.ts 完成（cookie 可伪造，付费内容必须服务端复核）。
// proxy 只负责保护管理后台 /admin 与 /api/admin（要求已登录），其余一律放行。
// （Next 16 起 middleware 约定更名为 proxy。）
const PROTECTED_PREFIXES = ["/admin", "/api/admin"];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
}

export function proxy(request: NextRequest) {
  if (!isAuthEnabled()) return NextResponse.next();

  const { pathname } = request.nextUrl;
  if (!isProtected(pathname)) return NextResponse.next();

  // proxy 只看 cookie 是否存在（Edge 轻量）；email 白名单校验在 /admin 页面与
  // /api/admin 路由内（Node runtime，能用 SDK 取 email）完成。
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/auth/login";
  loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
