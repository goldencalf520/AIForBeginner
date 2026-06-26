"use client";

import { useActionState, useState } from "react";
import { Database, Globe, Palette, Sparkles } from "lucide-react";
import { saveSettings, type ActionState } from "@/app/admin/settings/actions";
import { SeedButton } from "./SeedButton";
import type { SiteConfig } from "@/lib/settings";
import { THEMES, type ThemeId } from "@/lib/themes";
import { SiteThemePicker } from "@/components/settings/ThemePicker";
import {
  SettingsField,
  SettingsPanelHeader,
  SettingsSection,
  SettingsSidebarTabs,
  type SettingsTabItem,
} from "@/components/settings/ui";

const TABS: SettingsTabItem[] = [
  {
    id: "site",
    label: "站点信息",
    icon: <Globe className="h-5 w-5" />,
    description: "标题与品牌",
  },
  {
    id: "appearance",
    label: "主题外观",
    icon: <Palette className="h-5 w-5" />,
    description: "默认主题",
  },
  {
    id: "data",
    label: "数据管理",
    icon: <Database className="h-5 w-5" />,
    description: "初始化课程",
  },
];

const TAB_COPY: Record<string, { title: string; description: string }> = {
  site: {
    title: "站点信息",
    description: "显示在浏览器标签、顶栏 Logo 旁，以及 SEO 元数据中。",
  },
  appearance: {
    title: "主题外观",
    description: "全站默认主题。用户可在个人设置中选择其他预设，或继续跟随站点。",
  },
  data: {
    title: "数据管理",
    description: "首次上线或需要重置时，一键写入内置课程种子数据。",
  },
};

export function AdminSettingsPanel({ config }: { config: SiteConfig }) {
  const [tab, setTab] = useState("site");
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveSettings, null);
  const [siteTheme, setSiteTheme] = useState<ThemeId>(config.siteTheme);

  const copy = TAB_COPY[tab] ?? TAB_COPY.site;

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <SettingsSidebarTabs tabs={TABS} active={tab} onChange={setTab} />

        <div className="min-w-0 flex-1 p-5 sm:p-6">
          <SettingsPanelHeader title={copy.title} description={copy.description} />

          {tab === "data" ? (
            <SettingsSection
              title="生成课程内容"
              description="从代码库中的种子数据写入数据库。会删除现有全部课程后再导入。"
            >
              <SeedButton />
            </SettingsSection>
          ) : (
            <form action={formAction} className="space-y-5">
              {tab === "site" && (
                <SettingsSection title="基本信息">
                  <SettingsField
                    label="站点标题"
                    hint="建议保持简短，例如「AI 小白课堂」。"
                  >
                    <input name="siteTitle" defaultValue={config.siteTitle} className="field" />
                  </SettingsField>
                </SettingsSection>
              )}

              {tab === "appearance" && (
                <SettingsSection
                  title="默认主题"
                  description="新访客与选择「跟随站点」的用户将看到此主题。"
                >
                  <input type="hidden" name="siteTheme" value={siteTheme} />
                  <SiteThemePicker
                    value={siteTheme}
                    onChange={setSiteTheme}
                    themes={THEMES}
                  />
                </SettingsSection>
              )}

              {tab !== "site" && (
                <input type="hidden" name="siteTitle" value={config.siteTitle} />
              )}
              {tab !== "appearance" && (
                <input type="hidden" name="siteTheme" value={config.siteTheme} />
              )}

              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <button type="submit" disabled={pending} className="btn-primary">
                  {pending ? "保存中…" : "保存当前设置"}
                </button>
                {state && (
                  <span className={`text-sm ${state.ok ? "text-success" : "text-danger"}`}>
                    {state.message}
                  </span>
                )}
              </div>
            </form>
          )}

          {tab === "appearance" && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-border/60 bg-card/30 px-3 py-2.5 text-xs text-text-muted">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <span>
                保存后刷新页面即可预览。共 3 套夜间主题 + 3 套白天主题，用户可在右上角个人设置中切换。
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
