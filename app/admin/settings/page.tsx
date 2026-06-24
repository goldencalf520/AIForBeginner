import Link from "next/link";
import { isAdminViewer } from "@/lib/access";
import { getSiteConfig } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { SeedButton } from "@/components/admin/SeedButton";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  if (!(await isAdminViewer())) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">无权访问</h1>
        <Link href="/" className="text-sm underline">
          返回首页
        </Link>
      </div>
    );
  }

  const config = await getSiteConfig();

  return (
    <div className="space-y-10">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">设置</h1>
        <nav className="flex gap-4 text-sm">
          <Link href="/admin" className="underline">
            内容管理
          </Link>
          <Link href="/" className="underline">
            查看站点
          </Link>
        </nav>
      </header>

      <section className="rounded-xl border border-black/10 p-5 dark:border-white/10">
        <h2 className="mb-1 text-sm font-semibold">初始化数据</h2>
        <p className="mb-4 text-xs text-neutral-500">
          首次上线点一下即可生成演示课程；之后用「内容管理」逐条编辑或替换为真实内容。
        </p>
        <SeedButton />
      </section>

      <section className="rounded-xl border border-black/10 p-5 dark:border-white/10">
        <h2 className="mb-4 text-sm font-semibold">外观</h2>
        <SettingsForm config={config} />
      </section>
    </div>
  );
}
