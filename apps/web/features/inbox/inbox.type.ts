import type { EmailCategoryType, EmailPriorityType } from "@repo/schemas";

export type EmailActionBadgeType =
  "NEEDS_REPLY" | "DUE_TODAY" | "DUE_TOMORROW" | "OVERDUE";

export type InboxActionStatusType = "pending" | "approved" | "rejected";

export type InboxActionItemType = {
  id: string;
  label: string;
  /** Human-readable deadline pill, e.g. `Today, 5:00 PM`. */
  dueDate?: string;
  isCompleted: boolean;
};

export type InboxMailType = {
  id: string;
  sender: string;
  senderEmail: string;
  initials: string;
  subject: string;
  /** Raw snippet kept for compact surfaces and future list previews. */
  preview: string;
  /** AI one-line summary of what the email actually asks for. */
  summary: string;
  /** 2-3 key takeaways extracted by Sloth for the intelligence card. */
  bulletPoints: string[];
  /** Tasks extracted from the thread; checkable inside the drawer. */
  actionItems: InboxActionItemType[];
  /** Raw email body revealed by the collapsed "View original email" panel. */
  bodyText: string;
  /** Reply Sloth already prepared; presence shows the "Draft ready" badge. */
  draft?: string;
  /** Label Sloth proposes applying, e.g. `Sloth/Promotions`. */
  proposedLabel?: string;
  /** Human-readable deadline pill, e.g. `Due 5:00 PM` or `Thu Interview`. */
  deadline?: string;
  time: string;
  /** Sortable timestamp behind `time`; used for oldest-first ordering. */
  receivedAt: string;
  unread: boolean;
  category: EmailCategoryType;
  priority: EmailPriorityType;
  action?: EmailActionBadgeType;
  /** Local triage decision; resolved mail leaves the pending queue. */
  actionStatus: InboxActionStatusType;
};

export type InboxMailSectionType = {
  id: string;
  label: string | null;
  mails: InboxMailType[];
};
