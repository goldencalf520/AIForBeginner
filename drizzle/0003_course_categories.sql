CREATE TABLE "course_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "course_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "category_id" uuid;
--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_category_id_course_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."course_categories"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
INSERT INTO "course_categories" ("slug", "title", "description", "sort_order") VALUES
('ai-dev', 'AI 编程入门', '编程基础、AI 工具安装与 API 配置，从零建立开发心智。', 1),
('agent', 'Agent 实战', '开源 Agent 配置与 Skill / MCP / Memory 优化，打造专属工作流。', 2),
('mindset', '认知与成长', '思维方式与价值变现，突破「只会工作不会赚钱」的困局。', 3);
--> statement-breakpoint
UPDATE "courses" SET "category_id" = (SELECT "id" FROM "course_categories" WHERE "slug" = 'ai-dev')
WHERE "slug" IN ('ai-era-basics', 'dev-basics', 'ai-tools-setup');
--> statement-breakpoint
UPDATE "courses" SET "category_id" = (SELECT "id" FROM "course_categories" WHERE "slug" = 'agent')
WHERE "slug" IN ('open-agents', 'agent-optimization');
--> statement-breakpoint
UPDATE "courses" SET "category_id" = (SELECT "id" FROM "course_categories" WHERE "slug" = 'mindset')
WHERE "slug" = 'work-to-wealth';
