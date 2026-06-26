import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { getCourseCatalog } from "@/lib/db/queries";
import { getViewer } from "@/lib/access";
import { InviteAcquireHint } from "@/components/course/InviteAcquireHint";
import {
  CourseCatalog,
  CourseCatalogFallback,
} from "@/components/course/CourseCatalog";

export const dynamic = "force-dynamic";

// 首页 = 课程大纲。对所有人公开（含未登录）：按分类展示课程与各节标题。
export default async function HomePage() {
  const catalog = await getCourseCatalog();
  const courses = catalog.categories.flatMap((c) => c.courses).concat(catalog.uncategorized);
  const totalLessons = courses.reduce((n, c) => n + c.lessons.length, 0);
  const categoryCount = catalog.categories.filter((c) => c.courses.length > 0).length;

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border">
        <div className="bg-radial-glow pointer-events-none absolute inset-0" />
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-[0.07]" />
        <div className="relative px-6 py-16 md:px-12 md:py-24">
          <div className="chip mb-6 text-text-secondary">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            从零开始 · Claude / Codex / 开源 Agent 实战
          </div>
          <h1 className="heading-display text-balance text-5xl leading-[1.05] md:text-7xl">
            AI 小白
            <br />
            进阶课堂
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
            软件开发基础 · AI 工具安装与 API key 配置 · openclaw / pi / hermes 开源 agent ·
            skill / mcp / memory 优化。每节配套文本与视频，照着做就能上手。
          </p>
          <Suspense fallback={<HeroCtaFallback />}>
            <HeroCtas />
          </Suspense>
          <div className="mt-12 grid max-w-lg grid-cols-3 gap-6">
            <Stat value={String(categoryCount || courses.length)} label="个分类" />
            <Stat value={String(courses.length)} label="门课程" />
            <Stat value={String(totalLessons)} label="节内容" />
          </div>
        </div>
      </section>

      {/* 课程大纲 */}
      <section id="courses" className="space-y-6">
        <SectionHeader kicker="课程大纲" title="按分类浏览，循序渐进" />
        {courses.length === 0 ? (
          <div className="glass-card p-10 text-center text-text-secondary">
            暂无课程。管理员可在 <span className="text-text-primary">/admin/settings</span>{" "}
            一键生成演示数据。
          </div>
        ) : (
          <Suspense fallback={<CourseCatalogFallback catalog={catalog} />}>
            <CourseCatalogWithViewer catalog={catalog} />
          </Suspense>
        )}
      </section>
    </div>
  );
}

async function HeroCtas() {
  const viewer = await getViewer();
  return (
    <>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="#courses" className="btn-primary">
          开始学习 <ChevronRight className="h-4 w-4" />
        </Link>
        {!viewer.loggedIn && (
          <Link href="/auth/register" className="btn-secondary">
            注册解锁试看
          </Link>
        )}
      </div>
      {!viewer.loggedIn && (
        <>
          <p className="mt-8 text-sm text-text-muted">
            注册后可免费试看每门课第一节；使用邀请码解锁全部内容。
          </p>
          <div className="mt-4 max-w-md">
            <InviteAcquireHint compact />
          </div>
        </>
      )}
    </>
  );
}

function HeroCtaFallback() {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <Link href="#courses" className="btn-primary">
        开始学习 <ChevronRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

async function CourseCatalogWithViewer({
  catalog,
}: {
  catalog: Awaited<ReturnType<typeof getCourseCatalog>>;
}) {
  const viewer = await getViewer();
  return <CourseCatalog catalog={catalog} viewer={viewer} />;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="heading-display text-3xl text-primary">{value}</div>
      <div className="mt-1 text-xs text-text-muted">{label}</div>
    </div>
  );
}

function SectionHeader({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <Sparkles className="h-5 w-5 text-accent" />
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-text-muted">{kicker}</div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      </div>
    </div>
  );
}
