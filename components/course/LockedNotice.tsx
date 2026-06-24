import Link from "next/link";
import { Lock } from "lucide-react";
import type { Viewer } from "@/lib/access";
import { InviteAcquireHint } from "@/components/course/InviteAcquireHint";

// 内容加锁占位。按访问者状态给不同引导：未登录→登录；登录无码→去绑邀请码。
export function LockedNotice({ viewer }: { viewer: Viewer }) {
  const loggedOut = !viewer.loggedIn;
  return (
    <div className="glass-card relative overflow-hidden p-10 text-center">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-10" />
      <div className="relative">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
          <Lock className="h-6 w-6" />
        </div>
        {loggedOut ? (
          <>
            <h3 className="text-base font-semibold">登录后查看本节</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-text-secondary">
              登录即可免费试看每门课的第一节；使用邀请码可解锁全部内容。
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/auth/login" className="btn-primary">
                登录
              </Link>
              <Link href="/auth/register" className="btn-secondary">
                注册
              </Link>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-base font-semibold">使用邀请码解锁全部课程</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-text-secondary">
              {viewer.platformUnavailable
                ? "授权服务暂时不可用，请稍后重试。"
                : "你已登录，可免费试看每门课第一节。绑定有效邀请码即可解锁所有章节。"}
            </p>
            <div className="mt-6 flex justify-center">
              <Link href="/auth/invite" className="btn-primary">
                输入邀请码
              </Link>
            </div>
            <div className="mx-auto mt-6 max-w-md text-left">
              <InviteAcquireHint />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
