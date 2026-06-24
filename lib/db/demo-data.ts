import { schema } from "./index";
import type { AppDb } from "./index";

const { courses, lessons } = schema;

// 演示数据：覆盖课程大纲的几个主题域，每门课 ≥2 节，便于验证「第一节免费试看 + 其余加锁」。
// 真实内容请通过 /admin 后台或直接改库替换。视频 URL 留空（后续在 admin 上传 Vercel Blob）。
export const DEMO = [
  {
    slug: "dev-basics",
    title: "软件开发基础概念",
    description: "面向 AI 小白：什么是代码、终端、Git、环境变量，建立最小心智模型。",
    sortOrder: 1,
    lessons: [
      { slug: "what-is-code", title: "第一节 · 代码与程序到底是什么", body: "# 代码与程序\n\n本节用大白话解释代码、编译/解释、程序如何运行。\n\n（演示正文，登录后即可免费试看本节。）" },
      { slug: "terminal-git", title: "第二节 · 终端与 Git 入门", body: "# 终端与 Git\n\n命令行基础、Git 提交/分支的最小用法。\n\n（演示正文，需邀请码解锁。）" },
    ],
  },
  {
    slug: "ai-tools-setup",
    title: "AI 工具下载与安装",
    description: "Claude、Codex 等 AI 编码工具的下载、安装与 API key 获取配置。",
    sortOrder: 2,
    lessons: [
      { slug: "install-claude", title: "第一节 · 安装 Claude / Codex", body: "# 安装 AI 工具\n\nClaude、Codex 的下载与首次启动。\n\n（演示正文，登录后即可免费试看本节。）" },
      { slug: "api-key", title: "第二节 · API key 的获取与配置", body: "# API key\n\n在哪拿 key、如何安全地配置到环境变量。\n\n（演示正文，需邀请码解锁。）" },
    ],
  },
  {
    slug: "open-agents",
    title: "开源 Agent 配置",
    description: "openclaw、pi agent、hermes agent 等开源 agent 的下载与配置。",
    sortOrder: 3,
    lessons: [
      { slug: "openclaw", title: "第一节 · openclaw 下载与配置", body: "# openclaw\n\n安装、配置、跑通第一个任务。\n\n（演示正文，登录后即可免费试看本节。）" },
      { slug: "pi-hermes", title: "第二节 · pi agent 与 hermes agent", body: "# pi / hermes agent\n\n两个开源 agent 的配置要点与对比。\n\n（演示正文，需邀请码解锁。）" },
    ],
  },
  {
    slug: "agent-optimization",
    title: "Agent 优化：Skill / MCP / Memory",
    description: "用 skill、mcp、memory 等机制优化 agent 的能力与稳定性。",
    sortOrder: 4,
    lessons: [
      { slug: "skills", title: "第一节 · Skill 是什么、怎么用", body: "# Skill\n\n技能机制与触发方式。\n\n（演示正文，登录后即可免费试看本节。）" },
      { slug: "mcp-memory", title: "第二节 · MCP 与 Memory 优化", body: "# MCP 与 Memory\n\n接入 MCP 工具、用 memory 持久化上下文。\n\n（演示正文，需邀请码解锁。）" },
    ],
  },
];

/**
 * 清空课程/章节并写入演示数据。⚠️ 会删除现有全部课程内容，仅用于初始化/重置。
 * 返回写入的课程数与章节数。
 */
export async function seedDemoCourses(db: AppDb): Promise<{ courses: number; lessons: number }> {
  await db.delete(lessons);
  await db.delete(courses);

  let lessonCount = 0;
  for (const c of DEMO) {
    const [course] = await db
      .insert(courses)
      .values({ slug: c.slug, title: c.title, description: c.description, sortOrder: c.sortOrder })
      .returning();
    await db.insert(lessons).values(
      c.lessons.map((l, i) => ({
        courseId: course.id,
        slug: l.slug,
        title: l.title,
        bodyMd: l.body,
        sortOrder: i + 1,
      }))
    );
    lessonCount += c.lessons.length;
  }
  return { courses: DEMO.length, lessons: lessonCount };
}
