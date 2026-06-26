import "server-only";
import { unstable_cache } from "next/cache";
import { db, schema } from "@/lib/db";

const { siteSettings } = schema;

/** 站点设置数据缓存的 tag。保存设置后用 revalidateTag 失效。 */
export const SETTINGS_CACHE_TAG = "site-settings";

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
 * 用 unstable_cache 按 tag 缓存：跨请求复用，避免每次渲染都查库；保存设置后失效。
 */
export const getSiteConfig = unstable_cache(
  async function getSiteConfig(): Promise<SiteConfig> {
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
  },
  ["site-config"],
  { tags: [SETTINGS_CACHE_TAG] }
);

/** 批量 upsert 设置项。 */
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
