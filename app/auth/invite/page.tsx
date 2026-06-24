import { Suspense } from "react";
import { InviteForm } from "@/components/auth/InviteForm";
import { InviteAcquireHint } from "@/components/course/InviteAcquireHint";

export default function InvitePage() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <Suspense fallback={null}>
        <InviteForm />
      </Suspense>
      <InviteAcquireHint />
    </div>
  );
}
