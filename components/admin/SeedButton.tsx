"use client";

import { useActionState } from "react";
import { runSeed, type ActionState } from "@/app/admin/settings/actions";

export function SeedButton() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(runSeed, null);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm("将清空现有全部课程，并写入演示数据。确定继续？")) {
          e.preventDefault();
        }
      }}
      className="space-y-2"
    >
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {pending ? "生成中…" : "生成演示数据"}
      </button>
      {state && (
        <p className={`text-sm ${state.ok ? "text-emerald-600" : "text-red-600"}`}>
          {state.message}
        </p>
      )}
      <p className="text-xs text-neutral-500">
        ⚠️ 会清空现有课程后写入 4 门演示课。适合首次初始化或重置。
      </p>
    </form>
  );
}
