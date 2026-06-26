import { isAdminViewer } from "@/lib/access";
import { getSiteConfig } from "@/lib/settings";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminSettingsPanel } from "@/components/admin/AdminSettingsPanel";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  if (!(await isAdminViewer())) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">无权访问</h1>
        <p className="text-sm text-text-secondary">需要管理员账号。</p>
      </div>
    );
  }

  const config = await getSiteConfig();

  return (
    <div className="space-y-8">
      <AdminNav active="settings" />
      <AdminSettingsPanel config={config} />
    </div>
  );
}
