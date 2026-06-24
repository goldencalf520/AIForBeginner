"use client";

import { useActionState } from "react";
import { runSeed, type ActionState } from "@/app/admin/settings/actions";

export function SeedButton() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(runSeed, null);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm("将清空现有全部课程，并写入内置课程内容（4 门 / 19 节）。确定继续？")) {
          e.preventDefault();
        }
      }}
      className="space-y-2"
    >
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "生成中…" : "生成课程内容"}
      </button>
      {state && (
        <p className={`text-sm ${state.ok ? "text-success" : "text-danger"}`}>
          {state.message}
        </p>
      )}
      <p className="text-xs text-text-muted">
        ⚠️ 会清空现有课程后写入内置课程内容（4 门 / 19 节正文，视频位留空，后续在「内容管理」上传）。适合首次初始化或重置。
      </p>
    </form>
  );
}
