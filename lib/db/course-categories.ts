/** 种子数据与迁移回填用的默认课程分类。 */
export const DEFAULT_COURSE_CATEGORIES = [
  {
    slug: "ai-dev",
    title: "AI 编程入门",
    description: "编程基础、AI 工具安装与 API 配置，从零建立开发心智。",
    sortOrder: 1,
  },
  {
    slug: "agent",
    title: "Agent 实战",
    description: "开源 Agent 配置与 Skill / MCP / Memory 优化，打造专属工作流。",
    sortOrder: 2,
  },
  {
    slug: "mindset",
    title: "认知与成长",
    description: "思维方式与价值变现，突破「只会工作不会赚钱」的困局。",
    sortOrder: 3,
  },
] as const;

/** 已有课程 slug → 分类 slug（迁移回填 / 种子写入）。 */
export const COURSE_CATEGORY_BY_SLUG: Record<string, string> = {
  "ai-era-basics": "ai-dev",
  "dev-basics": "ai-dev",
  "ai-tools-setup": "ai-dev",
  "open-agents": "agent",
  "agent-optimization": "agent",
  "work-to-wealth": "mindset",
};
