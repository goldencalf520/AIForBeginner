import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Lock, PlayCircle, Sparkles } from "lucide-react";
import { getCourseOutline, type CourseWithLessons } from "@/lib/db/queries";
import { getViewer, lessonBadge, type Viewer } from "@/lib/access";
import { InviteAcquireHint } from "@/components/course/InviteAcquireHint";

export const dynamic = "force-dynamic";

// 首页 = 课程大纲。对所有人公开（含未登录）：展示课程与各节标题。
// 大纲数据按 tag 缓存且不依赖访问者，先渲染；访问者相关部分（CTA、角标）经
// Suspense 流式补齐，避免外部鉴权平台延迟阻塞首屏。
export default async function HomePage() {
  const courses = await getCourseOutline();
  const totalLessons = courses.reduce((n, c) => n + c.lessons.length, 0);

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
          <div className="mt-12 grid max-w-md grid-cols-3 gap-6">
            <Stat value={String(courses.length)} label="门课程" />
            <Stat value={String(totalLessons)} label="节内容" />
            <Stat value="试看" label="注册解锁" />
          </div>
        </div>
      </section>

      {/* 课程大纲 */}
      <section id="courses" className="space-y-6">
        <SectionHeader kicker="课程大纲" title="四大模块，循序渐进" />
        {courses.length === 0 ? (
          <div className="glass-card p-10 text-center text-text-secondary">
            暂无课程。管理员可在 <span className="text-text-primary">/admin/settings</span> 一键生成演示数据。
          </div>
        ) : (
          <Suspense fallback={<CourseGrid courses={courses} viewer={null} />}>
            <CourseGridWithViewer courses={courses} />
          </Suspense>
        )}
      </section>
    </div>
  );
}

// ── 访问者相关（流式）──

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

async function CourseGridWithViewer({ courses }: { courses: CourseWithLessons[] }) {
  const viewer = await getViewer();
  return <CourseGrid courses={courses} viewer={viewer} />;
}

// ── 纯展示：viewer=null 时按未登录态渲染（作为流式 fallback）──

function CourseGrid({
  courses,
  viewer,
}: {
  courses: CourseWithLessons[];
  viewer: Viewer | null;
}) {
  const v = viewer ?? { loggedIn: false, inviteValid: false };
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {courses.map((course, ci) => (
        <section key={course.id} className="glass-card card-hover relative overflow-hidden p-6">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative">
            <div className="mb-1 flex items-center gap-2">
              <span className="font-mono text-xs text-primary">
                {String(ci + 1).padStart(2, "0")}
              </span>
              <h2 className="text-lg font-semibold">
                <Link href={`/courses/${course.slug}`} className="hover:text-primary">
                  {course.title}
                </Link>
              </h2>
            </div>
            <p className="mb-4 text-sm text-text-secondary">{course.description}</p>

            <ol className="space-y-1.5">
              {course.lessons.map((lesson, i) => {
                const badge = lessonBadge(v, i === 0);
                return (
                  <li key={lesson.id}>
                    <Link
                      href={`/courses/${course.slug}/${lesson.slug}`}
                      className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-text-secondary transition-colors hover:bg-card-hover hover:text-text-primary"
                    >
                      <span className="font-mono text-xs text-text-muted">{i + 1}.</span>
                      <span className="flex-1">{lesson.title}</span>
                      {badge === "trial" ? (
                        <span className="chip border-success/40 text-success">
                          <PlayCircle className="h-3 w-3" /> 试看
                        </span>
                      ) : badge === "watchable" ? (
                        <span className="inline-flex items-center gap-1 text-xs text-success">
                          <PlayCircle className="h-3 w-3" /> 可观看
                        </span>
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-text-muted" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ))}
    </div>
  );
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
