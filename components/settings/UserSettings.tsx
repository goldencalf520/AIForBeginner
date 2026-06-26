"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Bot, Palette, Settings, Sparkles, X } from "lucide-react";
import {
  SettingsPanelHeader,
  SettingsSection,
  SettingsSidebarTabs,
  type SettingsTabItem,
} from "@/components/settings/ui";
import { ThemePicker } from "@/components/settings/ThemePicker";
import {
  THEMES,
  applyThemeToDocument,
  getTheme,
  readThemePrefFromStorage,
  persistThemePref,
  type ThemeChoice,
  type ThemeId,
  type ThemeMode,
  type ThemePref,
} from "@/lib/themes";

export const AI_STORAGE_KEY = "afb:ai";

interface AiPref {
  model: string;
  apiKey: string;
}

const MODELS = [
  { id: "claude-opus-4-8", label: "Claude Opus 4.8（最强）" },
  { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6（均衡）" },
  { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5（轻快）" },
  { id: "claude-fable-5", label: "Fable 5" },
];

const TABS: SettingsTabItem[] = [
  {
    id: "theme",
    label: "主题",
    icon: <Palette className="h-4 w-4" />,
    description: "夜间 / 白天",
  },
  {
    id: "ai",
    label: "AI 助手",
    icon: <Bot className="h-4 w-4" />,
    description: "模型偏好",
  },
];

const DEFAULT_AI: AiPref = { model: MODELS[0].id, apiKey: "" };

function readAiPref(): AiPref {
  if (typeof window === "undefined") return DEFAULT_AI;
  try {
    const raw = localStorage.getItem(AI_STORAGE_KEY);
    if (raw) return { ...DEFAULT_AI, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return DEFAULT_AI;
}

function initialMode(pref: ThemePref, siteTheme: ThemeId): ThemeMode {
  if (pref.choice === "site") return getTheme(siteTheme).mode;
  return getTheme(pref.choice).mode;
}

export function UserSettings({ siteTheme }: { siteTheme: ThemeId }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("theme");
  const [themePref, setThemePref] = useState<ThemePref>(() => readThemePrefFromStorage());
  const [mode, setMode] = useState<ThemeMode>(() =>
    initialMode(readThemePrefFromStorage(), siteTheme)
  );
  const [ai, setAi] = useState<AiPref>(() => readAiPref());

  useEffect(() => {
    applyThemeToDocument(themePref.choice, siteTheme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function updateTheme(choice: ThemeChoice) {
    const next = { choice };
    setThemePref(next);
    persistThemePref(next);
    applyThemeToDocument(choice, siteTheme);
    if (choice !== "site") setMode(getTheme(choice).mode);
  }

  function updateAi(next: AiPref) {
    setAi(next);
    try {
      localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="设置"
        onClick={() => setOpen(true)}
        className="btn-ghost px-2"
      >
        <Settings className="h-5 w-5" />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-start justify-center bg-black/60 p-4 pt-16 backdrop-blur-sm sm:pt-20"
            role="presentation"
            onClick={() => setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="个人设置"
              className="glass-card flex max-h-[min(680px,calc(100vh-5rem))] w-full max-w-lg flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
                    个人偏好
                  </p>
                  <span className="heading-display text-lg tracking-wider">设置</span>
                </div>
                <button
                  type="button"
                  aria-label="关闭"
                  onClick={() => setOpen(false)}
                  className="-mr-1 rounded-lg p-1.5 text-text-muted transition-colors hover:bg-card-hover hover:text-text-primary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-hidden sm:flex-row">
                <SettingsSidebarTabs tabs={TABS} active={tab} onChange={setTab} />

                <div className="min-h-0 flex-1 overflow-y-auto p-5">
                  {tab === "theme" ? (
                    <>
                      <SettingsPanelHeader
                        title="主题外观"
                        description="选择夜间或白天模式，再挑选一套预设主题。仅保存在本浏览器。"
                      />
                      <SettingsSection title="主题预设">
                        <ThemePicker
                          mode={mode}
                          onModeChange={setMode}
                          value={themePref.choice}
                          onChange={updateTheme}
                          themes={THEMES}
                          showSiteOption
                        />
                      </SettingsSection>
                    </>
                  ) : (
                    <>
                      <SettingsPanelHeader
                        title="AI 助手"
                        description="模型偏好与 API Key 预置，站内对话功能上线后自动沿用。"
                      />
                      <div className="space-y-4">
                        <SettingsSection title="模型">
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-text-secondary">默认模型</span>
                            <select
                              value={ai.model}
                              onChange={(e) => updateAi({ ...ai, model: e.target.value })}
                              className="field"
                            >
                              {MODELS.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.label}
                                </option>
                              ))}
                            </select>
                          </label>
                        </SettingsSection>
                        <SettingsSection title="凭据">
                          <label className="block space-y-1.5">
                            <span className="text-xs font-medium text-text-secondary">API Key</span>
                            <input
                              type="password"
                              autoComplete="off"
                              placeholder="sk-ant-..."
                              value={ai.apiKey}
                              onChange={(e) => updateAi({ ...ai, apiKey: e.target.value })}
                              className="field font-mono"
                            />
                            <p className="text-xs text-text-muted">
                              仅保存在本机，不会上传到服务器。
                            </p>
                          </label>
                        </SettingsSection>
                        <div className="flex items-start gap-2 rounded-lg border border-border/60 bg-card/30 px-3 py-2.5 text-xs text-text-muted">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                          <span>修改后自动保存，无需点击确认按钮。</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

// 兼容旧引用
export const BG_STORAGE_KEY = "afb:bg";
