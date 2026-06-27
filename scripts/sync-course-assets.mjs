#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".webm", ".m4v"]);
const NOTE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);

function usage() {
  return `
Usage:
  node scripts/sync-course-assets.mjs --course <course-slug> --video-dir <local-video-dir>

Options:
  --course <slug>          Required. Course slug in the database.
  --video-dir <path>       Local directory containing numbered lesson videos.
  --notes-dir <path>       Notes root. Defaults to public/courses.
  --access <private|public> Blob access. Defaults to private.
  --overwrite-video        Re-upload even if lessons.video_url already exists.
  --dry-run                Print planned changes without uploading or updating DB.
  --help                   Show this help.

Environment:
  DATABASE_URL             Postgres/Neon connection string.
  BLOB_READ_WRITE_TOKEN    Vercel Blob read-write token.
`.trim();
}

export function parseArgs(argv) {
  const options = {
    access: "private",
    dryRun: false,
    notesDir: "public/courses",
    overwriteVideo: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--overwrite-video") {
      options.overwriteVideo = true;
    } else if (arg === "--course") {
      options.course = argv[++i];
    } else if (arg === "--video-dir") {
      options.videoDir = argv[++i];
    } else if (arg === "--notes-dir") {
      options.notesDir = argv[++i];
    } else if (arg === "--access") {
      options.access = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (options.access !== "private" && options.access !== "public") {
    throw new Error("--access must be private or public.");
  }
  return options;
}

export function sortNotePages(fileNames) {
  return fileNames
    .map((fileName) => {
      const ext = path.extname(fileName).toLowerCase();
      const match = /^page-(\d+)\.(png|jpe?g|webp)$/i.exec(fileName);
      if (!match || !NOTE_EXTENSIONS.has(ext)) return null;
      return { number: Number(match[1]), fileName };
    })
    .filter(Boolean)
    .sort((a, b) => a.number - b.number);
}

export function buildNoteGalleryMarkdown(courseSlug, lessonSlug, pages) {
  const lines = [
    "## 图文笔记",
    "",
    "以下为课程原文笔记截图，可与下方整理正文对照阅读。",
  ];

  for (const page of pages) {
    lines.push(
      "",
      `![笔记第 ${page.number} 页](/courses/${courseSlug}/${lessonSlug}/${page.fileName})`
    );
  }

  return lines.join("\n");
}

export function replaceNoteGallerySection(body, galleryMarkdown) {
  const source = String(body ?? "").trimEnd();
  const gallery = galleryMarkdown.trim();
  const heading = /^##\s+图文笔记\s*$/m;
  const match = heading.exec(source);

  if (!match) {
    return source ? `${source}\n\n${gallery}` : gallery;
  }

  const start = match.index;
  const afterHeadingIndex = match.index + match[0].length;
  const nextHeading = /^##\s+(?!图文笔记\s*$).+$/gm;
  nextHeading.lastIndex = afterHeadingIndex;
  const next = nextHeading.exec(source);
  const end = next ? next.index : source.length;
  const before = source.slice(0, start).trimEnd();
  const after = source.slice(end).trimStart();

  return [before, gallery, after].filter(Boolean).join("\n\n");
}

export function matchVideoFilesToLessons(lessons, filePaths) {
  const bySortOrder = new Map(
    [...lessons]
      .sort((a, b) => Number(a.sortOrder) - Number(b.sortOrder))
      .map((lesson, index) => [index + 1, lesson])
  );
  const matches = new Map();

  for (const filePath of filePaths) {
    const ext = path.extname(filePath).toLowerCase();
    if (!VIDEO_EXTENSIONS.has(ext)) continue;
    const baseName = path.basename(filePath);
    const prefix = /^(\d+)/.exec(baseName);
    if (!prefix) continue;
    const lesson = bySortOrder.get(Number(prefix[1]));
    if (lesson) matches.set(lesson.slug, filePath);
  }

  return matches;
}

async function loadEnvFiles(cwd) {
  const dotenv = await import("dotenv");
  dotenv.config({ path: path.join(cwd, ".env.local"), quiet: true });
  dotenv.config({ path: path.join(cwd, ".env"), quiet: true });
}

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(dir, entry.name));
}

async function listNotePages(notesDir, courseSlug, lessonSlug) {
  const lessonNotesDir = path.join(notesDir, courseSlug, lessonSlug);
  try {
    const entries = await readdir(lessonNotesDir, { withFileTypes: true });
    return sortNotePages(entries.filter((entry) => entry.isFile()).map((entry) => entry.name));
  } catch (error) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }
}

function contentTypeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".mp4" || ext === ".m4v") return "video/mp4";
  if (ext === ".mov") return "video/quicktime";
  if (ext === ".webm") return "video/webm";
  return "application/octet-stream";
}

async function uploadVideo({ access, courseSlug, filePath, lessonSlug, overwriteVideo, token }) {
  const { put } = await import("@vercel/blob");
  const ext = path.extname(filePath).toLowerCase().replace(/[^a-z0-9.]/g, "") || ".mp4";
  const pathname = `videos/${courseSlug}/${lessonSlug}${ext}`;
  await stat(filePath);
  const blob = await put(pathname, await readFile(filePath), {
    access,
    addRandomSuffix: !overwriteVideo,
    allowOverwrite: overwriteVideo,
    contentType: contentTypeFor(filePath),
    multipart: false,
    token,
  });
  return blob.url;
}

async function connectDatabase(databaseUrl) {
  const postgres = (await import("postgres")).default;
  return postgres(databaseUrl, { prepare: false });
}

async function loadLessons(sql, courseSlug) {
  return sql`
    select
      l.id,
      l.slug,
      l.title,
      l.body_md as "bodyMd",
      l.video_url as "videoUrl",
      l.sort_order as "sortOrder"
    from lessons l
    join courses c on c.id = l.course_id
    where c.slug = ${courseSlug}
    order by l.sort_order asc
  `;
}

async function updateLesson(sql, lessonId, values) {
  await sql`
    update lessons
    set
      body_md = ${values.bodyMd},
      video_url = ${values.videoUrl}
    where id = ${lessonId}
  `;
}

async function runSync(rawOptions) {
  const cwd = process.cwd();
  const options = {
    ...rawOptions,
    notesDir: path.resolve(cwd, rawOptions.notesDir ?? "public/courses"),
    videoDir: rawOptions.videoDir ? path.resolve(cwd, rawOptions.videoDir) : null,
  };

  if (!options.course) throw new Error("--course is required.");
  if (!options.videoDir) throw new Error("--video-dir is required.");

  await loadEnvFiles(cwd);

  const databaseUrl = process.env.DATABASE_URL;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (!databaseUrl) throw new Error("DATABASE_URL is required.");
  if (!blobToken && !options.dryRun) throw new Error("BLOB_READ_WRITE_TOKEN is required.");

  const videoFiles = await listFiles(options.videoDir);
  const sql = await connectDatabase(databaseUrl);
  try {
    const lessons = await loadLessons(sql, options.course);
    if (lessons.length === 0) {
      throw new Error(`No lessons found for course: ${options.course}`);
    }

    const videoMatches = matchVideoFilesToLessons(lessons, videoFiles);
    const summary = [];

    for (const lesson of lessons) {
      const pages = await listNotePages(options.notesDir, options.course, lesson.slug);
      const gallery =
        pages.length > 0
          ? buildNoteGalleryMarkdown(options.course, lesson.slug, pages)
          : null;
      const bodyMd = gallery
        ? replaceNoteGallerySection(lesson.bodyMd ?? "", gallery)
        : lesson.bodyMd ?? "";
      let videoUrl = lesson.videoUrl ?? null;
      const videoFile = videoMatches.get(lesson.slug);
      const shouldUploadVideo =
        Boolean(videoFile) && (options.overwriteVideo || !lesson.videoUrl);

      if (shouldUploadVideo && !options.dryRun) {
        console.log(`Uploading ${lesson.sortOrder}. ${lesson.slug} -> ${path.basename(videoFile)}`);
        videoUrl = await uploadVideo({
          access: options.access,
          courseSlug: options.course,
          filePath: videoFile,
          lessonSlug: lesson.slug,
          overwriteVideo: options.overwriteVideo,
          token: blobToken,
        });
      }

      const changed = bodyMd !== (lesson.bodyMd ?? "") || videoUrl !== (lesson.videoUrl ?? null);
      if (changed && !options.dryRun) {
        await updateLesson(sql, lesson.id, { bodyMd, videoUrl });
      }

      summary.push({
        bodyUpdated: gallery ? bodyMd !== (lesson.bodyMd ?? "") : false,
        lesson: lesson.slug,
        notePages: pages.length,
        updated: changed,
        videoFile: videoFile ? path.relative(cwd, videoFile) : null,
        videoUploaded: shouldUploadVideo,
      });
    }

    return summary;
  } finally {
    await sql.end();
  }
}

function printSummary(summary, dryRun) {
  console.log(dryRun ? "Dry run summary:" : "Sync summary:");
  for (const item of summary) {
    const flags = [
      item.videoFile ? `video=${item.videoFile}` : "video=missing",
      `notes=${item.notePages}`,
      item.videoUploaded ? "upload=yes" : "upload=no",
      item.bodyUpdated ? "body=yes" : "body=no",
      item.updated ? "db=yes" : "db=no",
    ];
    console.log(`- ${item.lesson}: ${flags.join(", ")}`);
  }
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
    if (options.help) {
      console.log(usage());
      return;
    }
    const summary = await runSync(options);
    printSummary(summary, options.dryRun);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    console.error("");
    console.error(usage());
    process.exitCode = 1;
  }
}

const directRunPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (directRunPath === fileURLToPath(import.meta.url)) {
  await main();
}
