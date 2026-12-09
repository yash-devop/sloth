import type { EmailCategoryType, EmailPriorityType } from "@repo/schemas";

export type EmailActionBadgeType =
  "NEEDS_REPLY" | "DUE_TODAY" | "DUE_TOMORROW" | "OVERDUE";

export type InboxMailType = {
  id: string;
  sender: string;
  senderEmail: string;
  initials: string;
  subject: string;
  /** Raw snippet; kept for the upcoming slide-over drawer. */
  preview: string;
  /** AI one-line summary of what the email actually asks for. */
  summary: string;
  /** Reply Sloth already prepared; presence shows the "Draft ready" badge. */
  draft?: string;
  /** Label Sloth proposes applying, e.g. `Sloth/Promotions`. */
  proposedLabel?: string;
  /** Whether Sloth extracted at least one action item from the thread. */
  hasActionItems: boolean;
  /** Human-readable deadline pill, e.g. `Due 5:00 PM` or `Thu Interview`. */
  deadline?: string;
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
