import type { EmailCategoryType, EmailPriorityType } from "@repo/schemas";

export type EmailActionBadgeType =
  "NEEDS_REPLY" | "DUE_TODAY" | "DUE_TOMORROW" | "OVERDUE";

export type InboxMailType = {
  id: string;
  sender: string;
  senderEmail: string;
  initials: string;
  subject: string;
  preview: string;
  shortMessagePreview: string;
  time: string;
  /** Sortable timestamp behind `time`; used for oldest-first ordering. */
  receivedAt: string;
  unread: boolean;
  category: EmailCategoryType;
  priority: EmailPriorityType;
  action?: EmailActionBadgeType;
};

export type InboxMailSectionType = {
  id: string;
  label: string | null;
  mails: InboxMailType[];
};
