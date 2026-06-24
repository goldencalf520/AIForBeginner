import "server-only";
import { cache } from "react";
import { db, schema } from "@/lib/db";

const { siteSettings } = schema;

export type BgType = "default" | "color" | "image";

export interface SiteConfig {
  siteTitle: string;
  bgType: BgType;
  bgColor: string;
  bgImageUrl: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  siteTitle: "AI 小白课堂",
  bgType: "default",
  bgColor: "#0a0a0a",
  bgImageUrl: "",
};

// 设置项在库里的 key。
export const SETTING_KEYS = {
  siteTitle: "site_title",
  bgType: "bg_type",
  bgColor: "bg_color",
  bgImageUrl: "bg_image_url",
} as const;

/**
 * 读取站点设置。表不存在 / 查询失败时回退默认值（初始化前也不至于让站点 500）。
 * 用 React cache 包裹：同一次请求内只查一次。
 */
export const getSiteConfig = cache(async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const rows = await db.select().from(siteSettings);
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const bgType = (map.get(SETTING_KEYS.bgType) as BgType) || DEFAULT_SITE_CONFIG.bgType;
    return {
      siteTitle: map.get(SETTING_KEYS.siteTitle) || DEFAULT_SITE_CONFIG.siteTitle,
      bgType: ["default", "color", "image"].includes(bgType) ? bgType : "default",
      bgColor: map.get(SETTING_KEYS.bgColor) || DEFAULT_SITE_CONFIG.bgColor,
      bgImageUrl: map.get(SETTING_KEYS.bgImageUrl) || DEFAULT_SITE_CONFIG.bgImageUrl,
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
});

/** 批量 upsert 设置项。 */
export async function setSettings(entries: Record<string, string>): Promise<void> {
  const values = Object.entries(entries).map(([key, value]) => ({ key, value }));
  for (const v of values) {
    await db
      .insert(siteSettings)
      .values({ key: v.key, value: v.value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: v.value, updatedAt: new Date() },
      });
  }
}
