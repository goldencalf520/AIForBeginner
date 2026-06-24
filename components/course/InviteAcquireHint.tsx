import Link from "next/link";
import { Ticket } from "lucide-react";
import { getInviteAcquireInfo } from "@/lib/invite-info";

interface InviteAcquireHintProps {
  /** 紧凑模式：单行提示，适合顶栏下方或卡片内。 */
  compact?: boolean;
}

// 说明如何获取邀请码。链接/邮箱来自 INVITE_GET_URL、INVITE_CONTACT_EMAIL。
export async function InviteAcquireHint({ compact = false }: InviteAcquireHintProps) {
  const { purchaseUrl, contactEmail } = getInviteAcquireInfo();

  if (!purchaseUrl && !contactEmail) {
    if (compact) return null;
    return (
      <p className="text-xs leading-relaxed text-text-muted">
        还没有邀请码？请联系课程管理员或关注官方渠道获取。
      </p>
    );
  }

  if (compact) {
    return (
      <p className="text-xs text-text-muted">
        还没有邀请码？
        {purchaseUrl ? (
          <>
            {" "}
            <Link href={purchaseUrl} className="text-primary underline underline-offset-2" target="_blank" rel="noopener noreferrer">
              前往获取
            </Link>
          </>
        ) : contactEmail ? (
          <>
            {" "}
            发邮件至{" "}
            <a href={`mailto:${contactEmail}`} className="text-primary underline underline-offset-2">
              {contactEmail}
            </a>
          </>
        ) : null}
      </p>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card/40 px-4 py-3">
      <div className="flex items-start gap-3">
        <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <div className="space-y-1.5 text-sm">
          <p className="font-medium text-text-primary">如何获取邀请码？</p>
          {purchaseUrl ? (
            <p className="text-text-secondary">
              前往{" "}
              <Link
                href={purchaseUrl}
                className="text-primary underline underline-offset-2 hover:text-primary-hover"
                target="_blank"
                rel="noopener noreferrer"
              >
                官方购买 / 申请页面
              </Link>{" "}
              获取邀请码，绑定后即可解锁全部课程。
            </p>
          ) : null}
          {contactEmail ? (
            <p className="text-text-secondary">
              {purchaseUrl ? "或" : ""}发送邮件至{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="text-primary underline underline-offset-2 hover:text-primary-hover"
              >
                {contactEmail}
              </a>{" "}
              申请邀请码。
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
