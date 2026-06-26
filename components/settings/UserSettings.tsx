"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Bot, Image as ImageIcon, Palette, Settings, X } from "lucide-react";

// 用户个人设置（存浏览器本地，不入服务端）：
//  1) 背景设置 —— 默认 / 纯色 / 图片，覆盖站点默认背景（仅本机生效）。
//  2) AI 设置 —— 模型偏好与 API Key 占位（暂未接真实对话，仅持久化备用）。

export const BG_STORAGE_KEY = "afb:bg";
export const AI_STORAGE_KEY = "afb:ai";

type BgType = "default" | "color" | "image";
interface BgPref {
  type: BgType;
  color: string;
  imageUrl: string;
}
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

interface SiteDefault {
  bgType: BgType;
  bgColor: string;
  bgImageUrl: string;
}

/** 把背景偏好应用到 <body>。type=default 时回落到站点默认（清掉个人内联样式）。 */
function applyBg(pref: BgPref, fallback: SiteDefault) {
  const el = document.body;
  const eff: { type: BgType; color: string; imageUrl: string } =
    pref.type === "default"
      ? { type: fallback.bgType, color: fallback.bgColor, imageUrl: fallback.bgImageUrl }
      : pref;

  if (eff.type === "color" && eff.color) {
    el.style.background = eff.color;
    el.style.backgroundImage = "none";
  } else if (eff.type === "image" && eff.imageUrl) {
    el.style.background = "";
    el.style.backgroundImage = `url(${eff.imageUrl})`;
    el.style.backgroundSize = "cover";
    el.style.backgroundPosition = "center";
    el.style.backgroundAttachment = "fixed";
  } else {
    // 站点默认（globals.css 的辉光）——清掉所有个人内联背景样式。
    el.style.background = "";
    el.style.backgroundImage = "";
    el.style.backgroundSize = "";
    el.style.backgroundPosition = "";
    el.style.backgroundAttachment = "";
  }
}

const DEFAULT_BG: BgPref = { type: "default", color: "#0a0a0a", imageUrl: "" };
const DEFAULT_AI: AiPref = { model: MODELS[0].id, apiKey: "" };

function readPref<T>(key: string, fallback: T): T {
  // 模态框首屏关闭、值不参与首帧渲染，故惰性读取 localStorage 不会引发 hydration 不一致。
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) return { ...fallback, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return fallback;
}

export function UserSettings(props: SiteDefault) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<"bg" | "ai">("bg");
  const [bg, setBg] = useState<BgPref>(() => readPref(BG_STORAGE_KEY, DEFAULT_BG));
  const [ai, setAi] = useState<AiPref>(() => readPref(AI_STORAGE_KEY, DEFAULT_AI));

  useEffect(() => {
    setMounted(true);
  }, []);

  // 水合后重新应用个人背景：<body style> 由根布局（服务端）控制，hydration 可能覆盖掉
  // 首屏脚本设的个人背景，这里仅做 DOM 同步（不 setState），把个人偏好补回去。
  useEffect(() => {
    applyBg(bg, props);
    // 只在挂载时执行一次。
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

  function updateBg(next: BgPref) {
    setBg(next);
    try {
      if (next.type === "default") localStorage.removeItem(BG_STORAGE_KEY);
      else localStorage.setItem(BG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    applyBg(next, props);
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

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-sm"
            role="presentation"
            onClick={() => setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="个人设置"
              className="glass-card w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
            {/* 头部 + 关闭 */}
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <span className="heading-display text-lg tracking-wider">设置</span>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setOpen(false)}
                className="-mr-1 rounded-lg p-1.5 text-text-muted transition-colors hover:bg-card-hover hover:text-text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tab 切换 */}
            <div className="flex gap-1 border-b border-border px-3 pt-3">
              <TabButton active={tab === "bg"} onClick={() => setTab("bg")} icon={<Palette className="h-4 w-4" />}>
                背景设置
              </TabButton>
              <TabButton active={tab === "ai"} onClick={() => setTab("ai")} icon={<Bot className="h-4 w-4" />}>
                AI 设置
              </TabButton>
            </div>

            <div className="space-y-4 p-5">
              {tab === "bg" ? (
                <>
                  <Field label="背景类型">
                    <div className="grid grid-cols-3 gap-2">
                      {(["default", "color", "image"] as BgType[]).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => updateBg({ ...bg, type: t })}
                          className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                            bg.type === t
                              ? "border-primary/60 bg-card-hover text-text-primary"
                              : "border-border text-text-secondary hover:bg-card-hover"
                          }`}
                        >
                          {t === "default" ? "默认" : t === "color" ? "纯色" : "图片"}
                        </button>
                      ))}
                    </div>
                  </Field>

                  {bg.type === "color" && (
                    <Field label="背景颜色">
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={bg.color}
                          onChange={(e) => updateBg({ ...bg, color: e.target.value })}
                          className="h-10 w-14 cursor-pointer rounded border border-border bg-transparent"
                        />
                        <input
                          type="text"
                          value={bg.color}
                          onChange={(e) => updateBg({ ...bg, color: e.target.value })}
                          className="field font-mono"
                        />
                      </div>
                    </Field>
                  )}

                  {bg.type === "image" && (
                    <Field label="背景图片 URL">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 shrink-0 text-text-muted" />
                        <input
                          type="url"
                          placeholder="https://..."
                          value={bg.imageUrl}
                          onChange={(e) => updateBg({ ...bg, imageUrl: e.target.value })}
                          className="field"
                        />
                      </div>
                    </Field>
                  )}

                  <p className="text-xs text-text-muted">背景仅保存在当前浏览器，刷新后保留。</p>
                </>
              ) : (
                <>
                  <Field label="默认模型">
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
                  </Field>

                  <Field label="API Key">
                    <input
                      type="password"
                      autoComplete="off"
                      placeholder="sk-ant-..."
                      value={ai.apiKey}
                      onChange={(e) => updateAi({ ...ai, apiKey: e.target.value })}
                      className="field font-mono"
                    />
                  </Field>

                  <p className="text-xs text-text-muted">
                    模型偏好与 Key 仅保存在当前浏览器。站内 AI 对话功能即将上线，届时会沿用此设置。
                  </p>
                </>
              )}
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-sm transition-colors ${
        active
          ? "border-primary text-text-primary"
          : "border-transparent text-text-secondary hover:text-text-primary"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-text-secondary">{label}</span>
      {children}
    </label>
  );
}
