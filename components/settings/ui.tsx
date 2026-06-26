"use client";

import type { ReactNode } from "react";

export interface SettingsTabItem {
  id: string;
  label: string;
  icon: ReactNode;
  description?: string;
}

/** 分组卡片：标题 + 说明 + 内容 */
export function SettingsSection({
  title,
  description,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-border bg-card/40 p-5 ${className}`}>
      <div className="mb-4 space-y-1.5">
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
        {description && <p className="text-xs leading-relaxed text-text-muted">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

/** 表单项：标签 + 可选提示 + 控件 */
export function SettingsField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-text-secondary">{label}</span>
      {children}
      {hint && <p className="text-xs text-text-muted">{hint}</p>}
    </label>
  );
}

/** 侧边栏 Tab（用于弹窗 / 后台宽面板） */
export function SettingsSidebarTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: SettingsTabItem[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <nav className="flex shrink-0 flex-col gap-2 border-b border-border p-3 sm:w-52 sm:border-b-0 sm:border-r sm:p-4">
      {tabs.map((tab) => {
        const selected = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-colors ${
              selected
                ? "bg-primary/10 text-text-primary ring-1 ring-primary/30"
                : "text-text-secondary hover:bg-card-hover hover:text-text-primary"
            }`}
          >
            <span className={`shrink-0 ${selected ? "text-primary" : "text-text-muted"}`}>
              {tab.icon}
            </span>
            <span className="min-w-0">
              <span className="block text-base font-medium leading-tight">{tab.label}</span>
              {tab.description && (
                <span className="mt-1 block text-xs leading-snug text-text-muted">
                  {tab.description}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/** 顶栏 Tab（紧凑场景） */
export function SettingsTopTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: SettingsTabItem[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-border px-3 pt-2">
      {tabs.map((tab) => {
        const selected = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-sm transition-colors ${
              selected
                ? "border-primary text-text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            <span className={selected ? "text-primary" : "text-text-muted"}>{tab.icon}</span>
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

/** 三选一 / 多选 pill 按钮组 */
export function SettingsChoiceGroup<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`rounded-lg border px-3 py-2.5 text-sm transition-colors ${
            value === opt.value
              ? "border-primary/60 bg-primary/10 text-text-primary ring-1 ring-primary/20"
              : "border-border text-text-secondary hover:border-primary/30 hover:bg-card-hover"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/** 面板内容区顶部的 Tab 标题 */
export function SettingsPanelHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-5 space-y-2 border-b border-border/60 pb-5">
      <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
      {description && <p className="text-sm leading-relaxed text-text-muted">{description}</p>}
    </div>
  );
}
