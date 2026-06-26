/** 站点与用户共用的主题预设（纯数据，客户端/服务端均可 import）。 */

export type ThemeMode = "dark" | "light";
export type ThemeId = "ember" | "midnight" | "forest" | "daybreak" | "paper" | "snow";
export type ThemeChoice = "site" | ThemeId;

export interface ThemeDefinition {
  id: ThemeId;
  label: string;
  description: string;
  mode: ThemeMode;
  /** 主题卡片预览色 [背景, 主色, 强调色] */
  swatch: [string, string, string];
}

export const THEME_STORAGE_KEY = "afb:theme";
export const DEFAULT_THEME_ID: ThemeId = "ember";

export const THEMES: ThemeDefinition[] = [
  {
    id: "ember",
    label: "炽焰",
    description: "深底 + 搏击红，站点默认风格",
    mode: "dark",
    swatch: ["#0a0a0b", "#e63946", "#ffb703"],
  },
  {
    id: "midnight",
    label: "午夜",
    description: "深蓝底 + 电光蓝，专注阅读",
    mode: "dark",
    swatch: ["#070b14", "#3b82f6", "#22d3ee"],
  },
  {
    id: "forest",
    label: "森夜",
    description: "墨绿底 + 松石绿，护眼沉稳",
    mode: "dark",
    swatch: ["#081210", "#10b981", "#a3e635"],
  },
  {
    id: "daybreak",
    label: "清晨",
    description: "浅灰白 + 天蓝，清爽明亮",
    mode: "light",
    swatch: ["#f5f7fb", "#2563eb", "#0ea5e9"],
  },
  {
    id: "paper",
    label: "纸感",
    description: "米白底 + 暖橙，温和不刺眼",
    mode: "light",
    swatch: ["#faf6f0", "#ea580c", "#f59e0b"],
  },
  {
    id: "snow",
    label: "云白",
    description: "冷白底 + 靛蓝，极简专业",
    mode: "light",
    swatch: ["#f8fafc", "#4f46e5", "#6366f1"],
  },
];

const THEME_MAP = new Map(THEMES.map((t) => [t.id, t]));

export function getTheme(id: string): ThemeDefinition {
  return THEME_MAP.get(id as ThemeId) ?? THEME_MAP.get(DEFAULT_THEME_ID)!;
}

export function isThemeId(id: string): id is ThemeId {
  return THEME_MAP.has(id as ThemeId);
}

export function themesByMode(mode: ThemeMode): ThemeDefinition[] {
  return THEMES.filter((t) => t.mode === mode);
}

export function resolveThemeId(choice: ThemeChoice, siteTheme: ThemeId): ThemeId {
  return choice === "site" ? siteTheme : choice;
}

export interface ThemePref {
  choice: ThemeChoice;
}

export const DEFAULT_THEME_PREF: ThemePref = { choice: "site" };

/** 解析站点默认主题 ID（兼容旧 bg_type 配置）。 */
export function parseSiteTheme(raw: string | undefined, legacyBgType?: string): ThemeId {
  if (raw && isThemeId(raw)) return raw;
  if (legacyBgType === "color" || legacyBgType === "image") return DEFAULT_THEME_ID;
  return DEFAULT_THEME_ID;
}

/** 在浏览器端应用主题到 <html>，并清掉旧版 body 内联背景。 */
export function applyThemeToDocument(choice: ThemeChoice, siteTheme: ThemeId): void {
  if (typeof document === "undefined") return;
  const id = resolveThemeId(choice, siteTheme);
  const theme = getTheme(id);
  const root = document.documentElement;
  root.dataset.theme = id;
  root.style.colorScheme = theme.mode;
  const body = document.body;
  body.style.background = "";
  body.style.backgroundImage = "";
  body.style.backgroundSize = "";
  body.style.backgroundPosition = "";
  body.style.backgroundAttachment = "";
}

/** 供 layout 内联脚本使用的最小 apply（字符串形式在 layout 里维护）。 */
export function readThemePrefFromStorage(): ThemePref {
  if (typeof window === "undefined") return DEFAULT_THEME_PREF;
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ThemePref>;
      if (parsed.choice === "site" || (parsed.choice && isThemeId(parsed.choice))) {
        return { choice: parsed.choice };
      }
    }
    // 迁移旧版 afb:bg
    const legacy = localStorage.getItem("afb:bg");
    if (legacy) {
      localStorage.removeItem("afb:bg");
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_THEME_PREF;
}

export function persistThemePref(pref: ThemePref): void {
  if (typeof window === "undefined") return;
  try {
    if (pref.choice === "site") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(pref));
  } catch {
    /* ignore */
  }
}
