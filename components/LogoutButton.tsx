"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function logout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }
  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className="btn-ghost relative shrink-0"
    >
      {loading ? "退出中…" : "退出"}
    </button>
  );
}
