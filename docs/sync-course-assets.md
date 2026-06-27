# 课程视频与图文笔记同步脚本

`scripts/sync-course-assets.mjs` 用于把本地课程视频和项目里的图文笔记截图同步到数据库中的对应课程章节。

脚本会做三件事：

1. 按章节顺序匹配本地视频文件。
2. 上传视频到 Vercel Blob，默认按 `private` 方式保存。
3. 扫描 `public/courses/<courseSlug>/<lessonSlug>/page-*.png` 等截图，生成并替换正文里的 `## 图文笔记` 段落。

## 环境变量

脚本会自动读取项目根目录的 `.env.local` 和 `.env`。也可以在命令行环境中直接提供变量。

必需变量：

```bash
DATABASE_URL="postgresql://..."
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."
```

`--dry-run` 只预览数据库和素材匹配结果，不上传 Blob，因此不需要 `BLOB_READ_WRITE_TOKEN`，但仍需要 `DATABASE_URL` 用来读取课程章节。

## 素材目录约定

视频目录中的文件名需要以章节序号开头：

```text
1打工人如何积累第一桶金.MOV
2你从「好学生 好工作 赚大钱」的梦中醒来了吗.MOV
3学习工作和赚钱的正确方法.MOV
```

脚本会按数据库里该课程的 `sort_order` 排序，将 `1` 匹配第一节、`2` 匹配第二节，依此类推。支持的视频扩展名：

```text
.mp4 .mov .webm .m4v
```

图文笔记截图放在：

```text
public/courses/<courseSlug>/<lessonSlug>/page-1.png
public/courses/<courseSlug>/<lessonSlug>/page-2.png
```

支持 `.png`、`.jpg`、`.jpeg`、`.webp`。脚本只识别 `page-N.ext` 这种格式，并按页码排序。

## 先预览

正式同步前建议先跑 dry-run：

```bash
node scripts/sync-course-assets.mjs \
  --course work-to-wealth \
  --video-dir "/Users/nitai/Documents/认知与框架/从「会工作」到「会赚钱」" \
  --dry-run
```

输出中重点看：

- `video=...` 是否匹配到了正确视频。
- `notes=N` 是否识别到对应截图页数。
- `upload=yes/no` 是否符合预期。
- `body=yes/no` 是否会更新正文中的图文笔记段落。
- `db=yes/no` 是否会写入数据库。

## 正式同步

确认 dry-run 结果后执行：

```bash
node scripts/sync-course-assets.mjs \
  --course work-to-wealth \
  --video-dir "/Users/nitai/Documents/认知与框架/从「会工作」到「会赚钱」"
```

默认行为：

- 视频上传为 `private` Blob。
- 如果某节课已经有 `video_url`，不会重复上传。
- 如果正文已有 `## 图文笔记`，只替换这一段，保留后面的课程正文。
- 如果正文没有 `## 图文笔记`，会把图文笔记追加到正文末尾。

## 覆盖已有视频

如果需要重新上传并覆盖已有 `video_url`：

```bash
node scripts/sync-course-assets.mjs \
  --course work-to-wealth \
  --video-dir "/Users/nitai/Documents/认知与框架/从「会工作」到「会赚钱」" \
  --overwrite-video
```

`--overwrite-video` 会使用稳定路径：

```text
videos/<courseSlug>/<lessonSlug>.<ext>
```

未加 `--overwrite-video` 时，脚本会让 Vercel Blob 自动加随机后缀，避免路径冲突。

## 上传为公开 Blob

当前课程播放已经支持 private Blob。只有在明确需要公开 URL 时才使用：

```bash
node scripts/sync-course-assets.mjs \
  --course work-to-wealth \
  --video-dir "/Users/nitai/Documents/认知与框架/从「会工作」到「会赚钱」" \
  --access public
```

## 常见问题

**提示 `No lessons found for course`**

检查 `--course` 是否是数据库里的课程 slug，例如 `work-to-wealth`。

**某一节显示 `video=missing`**

检查本地视频文件名是否以正确章节序号开头，且扩展名是否为 `.mp4`、`.mov`、`.webm` 或 `.m4v`。

**某一节显示 `notes=0`**

检查截图是否放在 `public/courses/<courseSlug>/<lessonSlug>/`，文件名是否是 `page-1.png`、`page-2.png` 这种格式。

**上传 private Blob 后页面不能播放**

确认生产环境配置了同一个 Blob store 的 `BLOB_READ_WRITE_TOKEN`。课程页会在服务端为 private Blob 生成临时播放 URL。
