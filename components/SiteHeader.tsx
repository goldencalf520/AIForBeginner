import Link from "next/link";
import { getViewer, isAdminEmail } from "@/lib/access";
import { getSiteConfig } from "@/lib/settings";
import { LogoutButton } from "./LogoutButton";

// 顶栏：根据访问者三级状态显示不同入口。Server Component（getViewer 同请求内已缓存）。
export async function SiteHeader() {
  const [viewer, config] = await Promise.all([getViewer(), getSiteConfig()]);
  const admin = isAdminEmail(viewer.email);

  return (
    <header className="sticky top-0 z-10 border-b border-black/10 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-black/60">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-semibold tracking-tight">
          {config.siteTitle}
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {!viewer.loggedIn && (
            <>
              <Link href="/auth/login" className="font-medium hover:underline">
                登录
              </Link>
              <Link
                href="/auth/register"
                className="rounded-md bg-black px-3 py-1.5 font-medium text-white dark:bg-white dark:text-black"
              >
                注册
              </Link>
            </>
          )}
          {viewer.loggedIn && (
            <>
              {!viewer.inviteValid && (
                <Link
                  href="/auth/invite"
                  className="rounded-md bg-black px-3 py-1.5 font-medium text-white dark:bg-white dark:text-black"
                >
                  用邀请码解锁
                </Link>
              )}
              {viewer.inviteValid && (
                <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600">
                  已解锁全部
                </span>
              )}
              {admin && (
                <Link href="/admin" className="font-medium hover:underline">
                  管理
                </Link>
              )}
              {viewer.email && (
                <span className="hidden text-neutral-500 sm:inline">{viewer.email}</span>
              )}
              <LogoutButton />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
