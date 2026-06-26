import Link from "next/link";
import { Cpu } from "lucide-react";
import { getViewer, isAdminEmail } from "@/lib/access";
import { isAuthEnabled } from "@/lib/auth/config";
import { getSiteConfig } from "@/lib/settings";
import { LogoutButton } from "./LogoutButton";
import { UserSettings } from "./settings/UserSettings";

// 顶栏外壳（logo + 占位 nav）。Suspense 等待 getViewer（访问鉴权平台）期间先渲染它，
// 避免外部平台延迟阻塞整页首屏。
export function SiteHeaderShell({ siteTitle }: { siteTitle: string }) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-pad flex h-16 items-center justify-between">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5">
          <span className="relative shrink-0">
            <Cpu className="h-7 w-7 text-primary transition-transform group-hover:scale-110" />
            <span className="pointer-events-none absolute inset-0 bg-primary/30 blur-xl transition group-hover:bg-primary/50" />
          </span>
          <span className="heading-display truncate text-xl tracking-wider">{siteTitle}</span>
        </Link>
      </div>
    </header>
  );
}

// 顶栏：根据访问者三级状态显示不同入口。Server Component（getViewer 同请求内已缓存）。
export async function SiteHeader() {
  const [viewer, config] = await Promise.all([getViewer(), getSiteConfig()]);
  const admin = isAdminEmail(viewer.email);
  const authEnabled = isAuthEnabled();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-pad flex h-16 items-center justify-between gap-3">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5">
          <span className="relative shrink-0">
            <Cpu className="h-7 w-7 text-primary transition-transform group-hover:scale-110" />
            <span className="pointer-events-none absolute inset-0 bg-primary/30 blur-xl transition group-hover:bg-primary/50" />
          </span>
          <span className="heading-display truncate text-xl tracking-wider">{config.siteTitle}</span>
        </Link>

        <nav className="relative z-10 flex shrink-0 items-center gap-2 text-sm">
          <UserSettings
            bgType={config.bgType}
            bgColor={config.bgColor}
            bgImageUrl={config.bgImageUrl}
          />
          {!viewer.loggedIn && (
            <>
              <Link href="/auth/login" className="btn-ghost">
                登录
              </Link>
              <Link href="/auth/register" className="btn-primary">
                注册
              </Link>
            </>
          )}
          {viewer.loggedIn && (
            <>
              {!viewer.inviteValid && (
                <Link href="/auth/invite" className="btn-primary">
                  用邀请码解锁
                </Link>
              )}
              {viewer.inviteValid && (
                <span className="chip border-success/40 text-success">已解锁全部</span>
              )}
              {admin && (
                <Link href="/admin" className="btn-ghost">
                  管理
                </Link>
              )}
              {viewer.email && (
                <span className="hidden max-w-[10rem] truncate text-text-muted sm:inline">
                  {viewer.email}
                </span>
              )}
              {authEnabled && <LogoutButton />}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
