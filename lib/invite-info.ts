import "server-only";

export interface InviteAcquireInfo {
  /** 购买或申请邀请码的外部链接（可选）。 */
  purchaseUrl: string | null;
  /** 无购买链接时的联系邮箱（可选）。 */
  contactEmail: string | null;
}

export function getInviteAcquireInfo(): InviteAcquireInfo {
  const purchaseUrl = process.env.INVITE_GET_URL?.trim() || null;
  const contactEmail = process.env.INVITE_CONTACT_EMAIL?.trim() || null;
  return { purchaseUrl, contactEmail };
}
