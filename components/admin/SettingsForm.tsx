"use client";

import { useActionState, useState } from "react";
import { saveSettings, type ActionState } from "@/app/admin/settings/actions";
import { ImageUpload } from "./ImageUpload";
import type { SiteConfig } from "@/lib/settings";

const fieldCls =
  "w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/15";

export function SettingsForm({ config }: { config: SiteConfig }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveSettings, null);
  const [bgType, setBgType] = useState(config.bgType);
  const [bgColor, setBgColor] = useState(config.bgColor);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-neutral-500">站点标题</label>
        <input name="siteTitle" defaultValue={config.siteTitle} className={fieldCls} />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-xs font-medium text-neutral-500">背景</legend>
        <div className="flex gap-4 text-sm">
          {(
            [
              ["default", "默认"],
              ["color", "纯色"],
              ["image", "图片"],
            ] as const
          ).map(([val, label]) => (
            <label key={val} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="bgType"
                value={val}
                checked={bgType === val}
                onChange={() => setBgType(val)}
              />
              {label}
            </label>
          ))}
        </div>

        {bgType === "color" && (
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-9 w-14 rounded border border-black/15 dark:border-white/15"
            />
            <input
              name="bgColor"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className={fieldCls}
            />
          </div>
        )}
        {bgType !== "color" && <input type="hidden" name="bgColor" value={bgColor} />}

        {bgType === "image" && <ImageUpload initialUrl={config.bgImageUrl} inputName="bgImageUrl" />}
        {bgType !== "image" && (
          <input type="hidden" name="bgImageUrl" value={config.bgImageUrl} />
        )}
      </fieldset>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
        >
          {pending ? "保存中…" : "保存设置"}
        </button>
        {state && (
          <span className={`text-sm ${state.ok ? "text-emerald-600" : "text-red-600"}`}>
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
