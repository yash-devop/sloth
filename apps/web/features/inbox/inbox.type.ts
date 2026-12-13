import type { EmailCategoryType, EmailPriorityType } from "@repo/schemas";

export type EmailActionBadgeType =
  "REQUIRES_REPLY" | "DUE_TODAY" | "DUE_TOMORROW" | "OVERDUE";

export type InboxActionStatusType = "pending" | "approved" | "rejected";

/** Bucket used by the Tasks view, authored on the fixture instead of parsed. */
export type InboxTaskDueGroupType = "today" | "upcoming" | "none";

export type InboxActionItemType = {
  id: string;
  label: string;
  /** Human-readable deadline pill, e.g. `Today, 5:00 PM`. */
  dueDate?: string;
  dueGroup: InboxTaskDueGroupType;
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
  /** Completion of a deadline-only task, i.e. a mail with no extracted items. */
  isDeadlineTaskCompleted?: boolean;
};

export type InboxMailSectionType = {
  id: string;
  label: string | null;
  mails: InboxMailType[];
};

/** One checkable row in the Tasks view, flattened from a mail. */
export type InboxTaskType = {
  id: string;
  mailId: string;
  /** `null` for deadline-only tasks that were never extracted as action items. */
  actionItemId: string | null;
  label: string;
  dueDate?: string;
  dueGroup: InboxTaskDueGroupType;
  isCompleted: boolean;
  sender: string;
  subject: string;
};

export type InboxTaskSectionMetaType = {
  id: InboxTaskDueGroupType;
  label: string;
};

export type InboxTaskSectionType = InboxTaskSectionMetaType & {
  tasks: InboxTaskType[];
};

export type InboxLogStatusType = "approved" | "rejected";

/** One sweep the agent executed, rendered in the Agent Log audit trail. */
export type InboxLogEntryType = {
  id: string;
  sender: string;
  subject: string;
  /** What the agent did, e.g. `Draft saved to Gmail` or `Label: Sloth/Receipts`. */
  actionLabel: string;
  status: InboxLogStatusType;
  /** ISO timestamp; rendered in UTC so server and client output match. */
  timestamp: string;
};
