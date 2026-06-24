import Link from "next/link";
import type { Viewer } from "@/lib/access";

// 内容加锁占位。按访问者状态给不同引导：未登录→登录；登录无码→去绑邀请码。
export function LockedNotice({ viewer }: { viewer: Viewer }) {
  const loggedOut = !viewer.loggedIn;
  return (
    <div className="rounded-xl border border-black/10 bg-black/[0.02] p-8 text-center dark:border-white/10 dark:bg-white/[0.03]">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-black/10 text-xl dark:border-white/15">
        🔒
      </div>
      {loggedOut ? (
        <>
          <h3 className="text-base font-semibold">登录后查看本节</h3>
          <p className="mt-1.5 text-sm text-neutral-500">
            登录即可免费试看每门课的第一节；使用邀请码可解锁全部内容。
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/auth/login"
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
            >
              登录
            </Link>
            <Link
              href="/auth/register"
              className="rounded-md border border-black/15 px-4 py-2 text-sm font-medium dark:border-white/20"
            >
              注册
            </Link>
          </div>
        </>
      ) : (
        <>
          <h3 className="text-base font-semibold">使用邀请码解锁全部课程</h3>
          <p className="mt-1.5 text-sm text-neutral-500">
            {viewer.platformUnavailable
              ? "授权服务暂时不可用，请稍后重试。"
              : "你已登录，可免费试看每门课第一节。绑定有效邀请码即可解锁所有章节。"}
          </p>
          <div className="mt-5 flex justify-center">
            <Link
              href="/auth/invite"
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
            >
              输入邀请码
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
