#!/usr/bin/env node

/**
 * 把「AI 图文笔记」PDF 转成结构化 Markdown（而不是页面截图）。
 *
 * 思路：
 *   1. 正文用 `pdftotext -raw`：该模式保留了项目符号字形
 *      （一级要点 = U+F06C，二级要点 = "o "，续行无符号），阅读顺序也正确。
 *   2. 末尾的「知识小结」表格用 `pdftotext -bbox-layout`：拿到词级坐标后，
 *      按列的 x 坐标聚类、按第 1 列锚点切分行，重建成 GFM 表格。
 *   3. 只对「康熙部首 / CJK 部首补充」码段做 NFKC 归一化，修复 PDF 字体里
 *      ⼯→工、⻓→长 这类乱码；不动全角标点（整段 NFKC 会把 ，：（）压成半角）。
 *
 * 依赖：poppler 的 pdftotext（`brew install poppler`）。
 *
 * 用法：
 *   node scripts/pdf-notes-to-markdown.mjs --pdf <file.pdf> [--out <file.md>] [--timestamps]
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const BULLET = ""; // 一级要点字形
const TIMESTAMP = /\s*(\d{1,2}:\d{2})\s*$/;
const HEADING = /^([一二三四五六七八九十百零]+)、\s*(.+)$/;
const SUBSECTION = /^(\d+)\.\s*(.+)$/;
const TABLE_ANCHOR = "知识点"; // 知识小结表格第一列表头

function usage() {
  return `
把 AI 图文笔记 PDF 转成结构化 Markdown。

用法：
  node scripts/pdf-notes-to-markdown.mjs --pdf <file.pdf> [选项]

选项：
  --pdf <path>     必填。源 PDF 路径。
  --out <path>     输出 Markdown 文件；缺省时打印到 stdout。
  --timestamps     在标题后保留视频时间戳（如 \`00:16\`），默认丢弃。
  --help           显示本帮助。
`.trim();
}

function parseArgs(argv) {
  const opts = { timestamps: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--help" || a === "-h") opts.help = true;
    else if (a === "--timestamps") opts.timestamps = true;
    else if (a === "--pdf") opts.pdf = argv[++i];
    else if (a === "--out") opts.out = argv[++i];
    else throw new Error(`未知参数：${a}`);
  }
  return opts;
}

// CJK 部首补充区（U+2E80–2EFF）里 NFKC 不分解的简体部首，手动补映射。
const RADICAL_FALLBACK = {
  "⻄": "西",
  "⻓": "长",
  "⻔": "门",
  "⻆": "角",
  "⻩": "黄",
  "⻋": "车",
  "⻅": "见",
};

/** 只归一化部首码段，保留全角标点。 */
function fixRadicals(s) {
  let out = "";
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if ((c >= 0x2e80 && c <= 0x2eff) || (c >= 0x2f00 && c <= 0x2fdf)) {
      const fixed = ch.normalize("NFKC");
      out += fixed !== ch ? fixed : RADICAL_FALLBACK[ch] ?? ch;
    } else {
      out += ch;
    }
  }
  return out;
}

/** 弯引号直接转中文「」，直引号按出现顺序成对转换。 */
function prettyQuotes(s) {
  let toggle = false;
  return s
    .replace(/“/g, "「")
    .replace(/”/g, "」")
    .replace(/"/g, () => ((toggle = !toggle) ? "「" : "」"));
}

function runPdftotext(pdf, mode) {
  try {
    return execFileSync("pdftotext", [...mode, pdf, "-"], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new Error("找不到 pdftotext，请先安装 poppler（brew install poppler）。");
    }
    throw err;
  }
}

/** 把一级要点正文按「标签：内容」拆出加粗。 */
function formatBullet(content, indent) {
  const m = content.match(/^([^：:]{1,12})[：:]\s*(.*)$/);
  if (m) {
    const [, label, rest] = m;
    return rest
      ? `${indent}- **${label}**：${rest}`
      : `${indent}- **${label}**：`;
  }
  return `${indent}- ${content}`;
}

function parseBody(raw, opts) {
  const lines = raw.split(/[\n\f]/); // \f 是跨页符，可能把两条要点连在一行
  const out = [];
  let lastIdx = -1; // 最近一个可续行的列表项/段落在 out 中的下标

  const isListItem = (s) => /^\s*- /.test(s);
  const blankBeforeList = () => {
    const prev = out[out.length - 1];
    if (prev !== undefined && prev !== "" && !isListItem(prev)) out.push("");
  };
  const push = (line, joinable) => {
    out.push(line);
    lastIdx = joinable ? out.length - 1 : -1;
  };

  for (let rawLine of lines) {
    let line = prettyQuotes(fixRadicals(rawLine)).trim();
    if (!line) continue;
    if (/^--.*--$/.test(line)) continue; // 「以下为 AI 生成…」免责声明
    if (line === BULLET) continue; // 孤立的空项目符号

    // 一级 / 二级要点
    let bullet = null;
    let indent = "";
    if (line.startsWith(BULLET)) {
      bullet = line.slice(BULLET.length).trim();
    } else if (/^o\s+/.test(line)) {
      bullet = line.replace(/^o\s+/, "");
      indent = "  ";
    }
    if (bullet !== null) {
      blankBeforeList();
      push(formatBullet(bullet, indent), true);
      continue;
    }

    // 标题
    const h = line.match(HEADING);
    if (h) {
      let title = h[2];
      const ts = title.match(TIMESTAMP);
      if (ts) title = title.replace(TIMESTAMP, "").trim();
      if (title.includes("知识小结")) {
        out.push("", `## ${title}`);
        return { markdown: out, sawTable: true };
      }
      const badge = opts.timestamps && ts ? ` \`${ts[1]}\`` : "";
      out.push("", `## ${title}${badge}`);
      lastIdx = -1;
      continue;
    }

    // 子标题（编号）
    const sub = line.match(SUBSECTION);
    if (sub) {
      let title = sub[2];
      const ts = title.match(TIMESTAMP);
      if (ts) title = title.replace(TIMESTAMP, "").trim();
      const badge = opts.timestamps && ts ? ` \`${ts[1]}\`` : "";
      out.push("", `### ${sub[1]}. ${title}${badge}`);
      lastIdx = -1;
      continue;
    }

    // 续行：拼到上一个列表项/段落（中文不加空格）
    if (lastIdx >= 0) {
      out[lastIdx] += line;
      continue;
    }
    out.push("", line);
    lastIdx = out.length - 1;
  }
  return { markdown: out, sawTable: false };
}

/** 从 -bbox-layout 提取词：{ page, x, y, text }（已修复部首）。 */
function parseWords(xml) {
  const words = [];
  const pageRe = /<page\b[^>]*>([\s\S]*?)<\/page>/g;
  const wordRe =
    /<word xMin="([\d.]+)" yMin="([\d.]+)"[^>]*>([\s\S]*?)<\/word>/g;
  let pm;
  let page = 0;
  while ((pm = pageRe.exec(xml))) {
    page += 1;
    let wm;
    while ((wm = wordRe.exec(pm[1]))) {
      const text = prettyQuotes(
        fixRadicals(
          wm[3]
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'"),
        ),
      ).trim();
      if (text) words.push({ page, x: +wm[1], y: +wm[2], text });
    }
  }
  return words;
}

const order = (w) => w.page * 100000 + w.y;

/** 单元格内多行合并：编号项用「；」连接，普通续行直接相接。 */
function joinCell(cellWords) {
  // 先按 y 归并成视觉行
  const sorted = cellWords.slice().sort((a, b) => order(a) - order(b) || a.x - b.x);
  const rows = [];
  for (const w of sorted) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(order(w) - order(last[0])) < 8) last.push(w);
    else rows.push([w]);
  }
  const lines = rows.map((r) =>
    r.sort((a, b) => a.x - b.x).map((w) => w.text).join(""),
  );

  const segments = [];
  for (const line of lines) {
    const m = line.match(/^(\d+)[.．、]\s*(.*)$/);
    if (m) segments.push(m[2]);
    else if (segments.length) segments[segments.length - 1] += line;
    else segments.push(line);
  }
  return segments.filter(Boolean).join("；").replace(/\|/g, "／");
}

function buildTable(words) {
  const start = words.findIndex((w) => w.text === TABLE_ANCHOR);
  if (start < 0) return null;
  const tableWords = words.slice(start);
  const header = tableWords[0];

  // 表头同一行的词 → 列锚点（x 坐标 + 标签）
  const headerRow = tableWords.filter(
    (w) => w.page === header.page && Math.abs(w.y - header.y) < 8,
  );
  // 表头单元格也可能换行（如「考试重点/易」+「混淆点」），按列归并
  const anchors = [];
  for (const w of headerRow.sort((a, b) => a.x - b.x)) {
    const last = anchors[anchors.length - 1];
    if (last && w.x - last.x < 40) last.label += w.text;
    else anchors.push({ x: w.x, label: w.text });
  }
  // 表头若有换行的下半行，并进对应列
  const headerY2 = tableWords.filter(
    (w) => w.page === header.page && w.y > header.y && w.y < header.y + 18,
  );
  for (const w of headerY2) nearestCol(anchors, w.x).label += w.text;

  const colOf = (w) => anchors.indexOf(nearestCol(anchors, w.x));
  const headerSet = new Set([...headerRow, ...headerY2]);
  const body = tableWords.filter((w) => !headerSet.has(w) && w !== header);

  // 第 1 列的词按 y 间隙分组 → 行锚点
  const col0 = body
    .filter((w) => colOf(w) === 0)
    .sort((a, b) => order(a) - order(b));
  const rowAnchors = [];
  let prevOrd = -Infinity;
  for (const w of col0) {
    // 与「上一个词」比间距：多行单元格内行距约 15，跨行间距更大
    if (order(w) - prevOrd >= 30) rowAnchors.push({ top: w, ord: order(w) });
    prevOrd = order(w);
  }
  if (!rowAnchors.length) return null;

  // 每个词归入「文档顺序中不晚于它」的最近行锚点
  const assign = (w) => {
    let chosen = rowAnchors[0];
    for (const a of rowAnchors) if (a.ord <= order(w) + 10) chosen = a;
    return chosen;
  };
  const rows = rowAnchors.map(() => anchors.map(() => []));
  for (const w of body) {
    const ri = rowAnchors.indexOf(assign(w));
    const ci = colOf(w);
    if (ri >= 0 && ci >= 0) rows[ri][ci].push(w);
  }

  const md = [];
  md.push(`| ${anchors.map((a) => a.label).join(" | ")} |`);
  md.push(`| ${anchors.map(() => "---").join(" | ")} |`);
  for (const row of rows) {
    md.push(`| ${row.map((cell) => joinCell(cell)).join(" | ")} |`);
  }
  return md;
}

function nearestCol(anchors, x) {
  let best = anchors[0];
  for (const a of anchors) if (Math.abs(a.x - x) < Math.abs(best.x - x)) best = a;
  return best;
}

function convert(pdf, opts) {
  const { markdown, sawTable } = parseBody(runPdftotext(pdf, ["-raw", "-enc", "UTF-8"]), opts);
  if (sawTable) {
    const table = buildTable(parseWords(runPdftotext(pdf, ["-bbox-layout", "-enc", "UTF-8"])));
    if (table) markdown.push("", ...table);
  }
  // 收尾：去掉首部空行、合并多余空行
  return markdown.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.pdf) {
    console.log(usage());
    process.exit(opts.help ? 0 : 1);
  }
  const md = convert(opts.pdf, opts);
  if (opts.out) {
    writeFileSync(opts.out, md);
    console.error(`已写入 ${opts.out}`);
  } else {
    process.stdout.write(md);
  }
}

main();
