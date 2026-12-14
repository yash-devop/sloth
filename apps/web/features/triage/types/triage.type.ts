import type { EmailPriorityType, EmailTriageCategoryType } from "@repo/schemas";

export type TriageActionStatusType = "pending" | "approved" | "rejected";

/** Group used by the Tasks view, authored on the fixture instead of parsed. */
export type TriageTaskDueGroupType = "today" | "upcoming" | "none";

export type TriageActionItemType = {
  id: string;
  label: string;
  /** Human-readable deadline pill, e.g. `Today, 5:00 PM`. */
  dueDate?: string;
  dueGroup: TriageTaskDueGroupType;
  isCompleted: boolean;
};

export type TriageMailType = {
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
  actionItems: TriageActionItemType[];
  /** Raw email body revealed by the collapsed "View original email" panel. */
  bodyText: string;
  /** Reply Sloth already prepared; presence shows the "Draft ready" badge. */
  draft?: string;
  /** Label Sloth proposes applying, e.g. `Sloth/Promotions`. */
  proposedLabel?: string;
  /** Human-readable deadline pill, e.g. `Due 5:00 PM` or `Thu Interview`. */
  deadline?: string;
  /** Group for deadline-only tasks, i.e. mails with a deadline but no items. */
  deadlineGroup?: TriageTaskDueGroupType;
  time: string;
  /** Sortable timestamp behind `time`; used for oldest-first ordering. */
  receivedAt: string;
  unread: boolean;
  /** PRD category; drives the row badge, filter tabs and the prepared action. */
  category: EmailTriageCategoryType;
  priority: EmailPriorityType;
  /** Local triage decision; resolved mail leaves the pending feed. */
  actionStatus: TriageActionStatusType;
  /** Completion of a deadline-only task, i.e. a mail with no extracted items. */
  isDeadlineTaskCompleted?: boolean;
};

export type TriageMailSectionType = {
  id: string;
  label: string | null;
  mails: TriageMailType[];
};

/** One checkable row in the Tasks view, flattened from a mail. */
export type TriageTaskType = {
  id: string;
  mailId: string;
  /** `null` for deadline-only tasks that were never extracted as action items. */
  actionItemId: string | null;
  label: string;
  dueDate?: string;
  dueGroup: TriageTaskDueGroupType;
  isCompleted: boolean;
  sender: string;
  subject: string;
};

export type TriageTaskSectionMetaType = {
  id: TriageTaskDueGroupType;
  label: string;
};

export type TriageTaskSectionType = TriageTaskSectionMetaType & {
  tasks: TriageTaskType[];
};

export type TriageLogStatusType = "approved" | "rejected";

/** One sweep the agent executed, rendered in the Agent Log audit trail. */
export type TriageLogEntryType = {
  id: string;
  sender: string;
  subject: string;
  /** What the agent did, e.g. `Draft saved to Gmail` or `Label: Sloth/Receipts`. */
  actionLabel: string;
  status: TriageLogStatusType;
  /** ISO timestamp; rendered in UTC so server and client output match. */
  timestamp: string;
};
