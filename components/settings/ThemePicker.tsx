"use client";

import { useState } from "react";
import { Check, Monitor } from "lucide-react";
import type { ThemeChoice, ThemeDefinition, ThemeId, ThemeMode } from "@/lib/themes";
import { getTheme } from "@/lib/themes";

interface ThemePickerProps {
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode) => void;
  value: ThemeChoice;
  onChange: (choice: ThemeChoice) => void;
  themes: ThemeDefinition[];
  showSiteOption?: boolean;
}

export function ThemePicker({
  mode,
  onModeChange,
  value,
  onChange,
  themes,
  showSiteOption = true,
}: ThemePickerProps) {
  const filtered = themes.filter((t) => t.mode === mode);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["dark", "夜间模式"],
            ["light", "白天模式"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onModeChange(id)}
            className={`rounded-lg border px-3 py-2.5 text-sm transition-colors ${
              mode === id
                ? "border-primary/60 bg-primary/10 text-text-primary ring-1 ring-primary/20"
                : "border-border text-text-secondary hover:border-primary/30 hover:bg-card-hover"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {showSiteOption && (
          <ThemeCard
            selected={value === "site"}
            onSelect={() => onChange("site")}
            label="跟随站点"
            description="使用管理员配置的默认主题"
            swatch={["#0a0a0b", "#e63946", "#ffb703"]}
            icon={<Monitor className="h-4 w-4" />}
          />
        )}
        {filtered.map((theme) => (
          <ThemeCard
            key={theme.id}
            selected={value === theme.id}
            onSelect={() => onChange(theme.id)}
            label={theme.label}
            description={theme.description}
            swatch={theme.swatch}
          />
        ))}
      </div>
    </div>
  );
}

function ThemeCard({
  selected,
  onSelect,
  label,
  description,
  swatch,
  icon,
}: {
  selected: boolean;
  onSelect: () => void;
  label: string;
  description: string;
  swatch: [string, string, string];
  icon?: React.ReactNode;
}) {
  const [bg, primary, accent] = swatch;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
        selected
          ? "border-primary/60 bg-primary/5 ring-1 ring-primary/25"
          : "border-border bg-card/30 hover:border-primary/30 hover:bg-card-hover"
      }`}
    >
      <span
        className="mt-0.5 flex h-12 w-12 shrink-0 flex-col overflow-hidden rounded-lg border border-border/80 shadow-inner"
        aria-hidden
      >
        <span className="h-1/2 w-full" style={{ background: bg }} />
        <span className="flex h-1/2 w-full">
          <span className="h-full w-1/2" style={{ background: primary }} />
          <span className="h-full w-1/2" style={{ background: accent }} />
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
          {icon}
          {label}
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-text-muted">{description}</span>
      </span>
      {selected && (
        <span className="absolute right-2.5 top-2.5 rounded-full bg-primary p-0.5 text-white">
          <Check className="h-3 w-3" />
        </span>
      )}
    </button>
  );
}

/** 后台站点默认主题选择（无「跟随站点」） */
export function SiteThemePicker({
  value,
  onChange,
  themes,
}: {
  value: ThemeId;
  onChange: (id: ThemeId) => void;
  themes: ThemeDefinition[];
}) {
  const current = getTheme(value);
  const [mode, setMode] = useState<ThemeMode>(current.mode);

  return (
    <ThemePicker
      mode={mode}
      onModeChange={setMode}
      value={value}
      onChange={(c) => {
        if (c !== "site") onChange(c);
      }}
      themes={themes}
      showSiteOption={false}
    />
  );
}
