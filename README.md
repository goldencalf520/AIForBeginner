# AIForBeginner · AI 小白课堂

面向 AI 小白的学习课程平台：软件开发基础概念、Claude / Codex 等 AI 工具的下载安装与
API key 配置、openclaw / pi / hermes 等开源 agent 的下载配置，以及 skill / mcp / memory
等 agent 优化。每节课含**正文（Markdown）+ 视频**。

## 三级访问门禁

| 访问者 | 能看到 |
|---|---|
| 未登录 | 仅课程大纲（课程 + 各节标题） |
| 已登录、未绑邀请码 | 大纲 + **每门课第一节**完整正文与视频（免费试看） |
| 已登录 + 有效邀请码 | 全部课程内容 |

- 登录 / 注册 / 邀请码由 [`auth-skill`](../../Tools/auth-skill)（`invite-auth`）接入的
  **InvitationSupabase** 平台托管，本项目不存密码。
- 大纲对所有人公开；付费内容在各页面 **server component** 用 `lib/access.ts` 服务端复核
  （cookie 可伪造，故不信任 `afb_invite_bound` cookie，付费内容一律经 SDK 校验）。
- `middleware.ts` 只保护 `/admin` 与 `/api/admin`，课程浏览路径全部放行。

## 技术栈

Next.js 16（App Router）· TypeScript · Tailwind v4 · Drizzle ORM · Vercel Blob（视频）。

## 数据库（Neon ⇄ Supabase 可切换）

`lib/db/index.ts` 按 `DB_DRIVER` 选驱动，业务代码只 `import { db, schema }`：

- `DB_DRIVER=neon`（默认）→ Vercel 自带 Neon（`@neondatabase/serverless` HTTP 驱动）
- `DB_DRIVER=postgres` → Supabase / 自托管 Postgres（`postgres.js` 驱动）

切库 = 改 `DATABASE_URL` + `DB_DRIVER`，零代码改动。

## 本地启动

```bash
cp .env.example .env.local        # 填入下列变量
npm install
npm run db:push                   # 或 db:generate + db:migrate，建表
npm run db:seed                   # 写入 4 门演示课（每门 2 节，首节免费）
npm run dev
```

必填环境变量（见 `.env.example`）：

- `DATABASE_URL` / `DB_DRIVER` —— 数据库
- `INVITE_GW_URL` / `INVITE_API_KEY` / `INVITE_API_SECRET` / `AUTH_USER_SALT` —— 鉴权平台
- `BLOB_READ_WRITE_TOKEN` —— Vercel Blob（视频上传）
- `ADMIN_EMAILS` —— 管理后台 `/admin` 白名单（逗号分隔邮箱）

> 本地无凭据想裸跑：设 `AUTH_ENABLED=0`，门禁短路放行（视为完整权限），仍需可用的 `DATABASE_URL`。

## 内容管理

`/admin`（管理员可见）可建/改/删课程与章节、编辑 Markdown 正文、**直传视频到 Vercel Blob**
（`@vercel/blob/client` 客户端直传，URL 自动回填入库）。演示数据视频留空，在此补传即可。

## 验证清单

1. 未登录访问 `/`、`/courses/<slug>`：可见大纲；进任意节，正文/视频被「上锁」占位替代。
2. 注册→登录（未绑码）：每门课第一节显示完整正文+视频；其余节仍上锁。
3. `/auth/invite` 绑定有效邀请码：所有节解锁。
4. 退出（顶栏「退出」）：恢复未登录视图。
5. 切库：把 `DATABASE_URL`/`DB_DRIVER` 指向 Supabase，重跑 `db:push` + `db:seed`，行为一致。
6. `npm run build` 应无类型/构建错误。

## 目录速览

```
app/                课程页（首页大纲 / 课程 / 单节）、/admin、/api/auth、/api/admin/blob-upload
lib/access.ts       三级门禁判定（getViewer / lessonAccess / isAdminViewer）— 核心
lib/auth/           auth-skill drop-in（签名 SDK、config、API 路由配套）
lib/db/             Drizzle schema / 多驱动连接 / 演示数据 seed / 查询
components/         course/*（正文·视频·上锁占位）、admin/VideoUpload、SiteHeader
middleware.ts       仅保护 /admin
```
