import Link from "next/link";
import { getCourseOutline } from "@/lib/db/queries";
import { getViewer } from "@/lib/access";

export const dynamic = "force-dynamic";

// 首页 = 课程大纲。对所有人公开（含未登录）：展示课程与各节标题。
export default async function HomePage() {
  const [courses, viewer] = await Promise.all([getCourseOutline(), getViewer()]);

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">AI 小白课堂</h1>
        <p className="max-w-2xl text-neutral-600 dark:text-neutral-400">
          从零开始：软件开发基础、Claude / Codex 等 AI 工具安装与 API key 配置、
          openclaw / pi / hermes 等开源 agent 配置，以及 skill / mcp / memory 优化。
        </p>
        {!viewer.loggedIn && (
          <p className="text-sm text-neutral-500">
            登录后可免费试看每门课第一节；使用邀请码解锁全部内容。
          </p>
        )}
      </section>

      {courses.length === 0 ? (
        <p className="text-neutral-500">暂无课程，请在 /admin 后台添加。</p>
      ) : (
        <div className="space-y-6">
          {courses.map((course) => (
            <section
              key={course.id}
              className="rounded-xl border border-black/10 p-5 dark:border-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">
                    <Link href={`/courses/${course.slug}`} className="hover:underline">
                      {course.title}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500">{course.description}</p>
                </div>
                <span className="shrink-0 text-xs text-neutral-400">
                  {course.lessons.length} 节
                </span>
              </div>

              <ol className="mt-4 space-y-1.5">
                {course.lessons.map((lesson, i) => {
                  const free = i === 0;
                  return (
                    <li key={lesson.id}>
                      <Link
                        href={`/courses/${course.slug}/${lesson.slug}`}
                        className="flex items-center gap-2 text-sm hover:underline"
                      >
                        <span className="text-neutral-400">{i + 1}.</span>
                        <span>{lesson.title}</span>
                        {free ? (
                          <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-600">
                            免费试看
                          </span>
                        ) : (
                          <span className="text-[11px] text-neutral-400">🔒</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
