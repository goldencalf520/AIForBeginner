import "server-only";
import { unstable_cache } from "next/cache";
import { db, schema } from "@/lib/db";
import {
  DEFAULT_THEME_ID,
  type ThemeId,
  isThemeId,
  parseSiteTheme,
} from "@/lib/themes";

const { siteSettings } = schema;

/** @deprecated 旧版背景类型，仅用于读取兼容 */
export type BgType = "default" | "color" | "image";

export interface SiteConfig {
  siteTitle: string;
  /** 站点默认主题（未登录 / 未自定义用户的默认值） */
  siteTheme: ThemeId;
  /** @deprecated 保留读取兼容，新代码请用 siteTheme */
  bgType: BgType;
  bgColor: string;
  bgImageUrl: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  siteTitle: "AI 小白课堂",
  siteTheme: DEFAULT_THEME_ID,
  bgType: "default",
  bgColor: "#0a0a0a",
  bgImageUrl: "",
};

export const SETTINGS_CACHE_TAG = "site-settings";

export const SETTING_KEYS = {
  siteTitle: "site_title",
  siteTheme: "site_theme",
  bgType: "bg_type",
  bgColor: "bg_color",
  bgImageUrl: "bg_image_url",
} as const;

export const getSiteConfig = unstable_cache(
  async function getSiteConfig(): Promise<SiteConfig> {
    try {
      const rows = await db.select().from(siteSettings);
      const map = new Map(rows.map((r) => [r.key, r.value]));
      const legacyBgType = (map.get(SETTING_KEYS.bgType) as BgType) || "default";
      const siteTheme = parseSiteTheme(map.get(SETTING_KEYS.siteTheme), legacyBgType);
      return {
        siteTitle: map.get(SETTING_KEYS.siteTitle) || DEFAULT_SITE_CONFIG.siteTitle,
        siteTheme: isThemeId(siteTheme) ? siteTheme : DEFAULT_THEME_ID,
        bgType: ["default", "color", "image"].includes(legacyBgType) ? legacyBgType : "default",
        bgColor: map.get(SETTING_KEYS.bgColor) || DEFAULT_SITE_CONFIG.bgColor,
        bgImageUrl: map.get(SETTING_KEYS.bgImageUrl) || DEFAULT_SITE_CONFIG.bgImageUrl,
      };
    } catch {
      return DEFAULT_SITE_CONFIG;
    }
  },
  ["site-config"],
  { tags: [SETTINGS_CACHE_TAG] }
);

export async function setSettings(entries: Record<string, string>): Promise<void> {
  await Promise.all(
    Object.entries(entries).map(([key, value]) =>
      db
        .insert(siteSettings)
        .values({ key, value, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value, updatedAt: new Date() },
        })
    )
  );
}
