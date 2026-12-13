import { INBOX_TASK_SECTIONS_DATA } from "./inbox-task-sections";
import type {
  InboxActionItemType,
  InboxLogEntryType,
  InboxLogStatusType,
  InboxMailType,
  InboxTaskSectionType,
  InboxTaskType,
} from "./inbox.type";

export const isPendingMail = (mail: InboxMailType) =>
  mail.actionStatus === "pending";

/**
 * Picks the next item in the queue after the current mail. Falls back to the
 * first remaining pending mail so resolving the last row still advances.
 */
export const findNextPendingMailId = (
  mails: InboxMailType[],
  currentMailId: string,
): string | null => {
  const currentIndex = mails.findIndex((mail) => mail.id === currentMailId);

  if (currentIndex === -1) {
    return mails.find(isPendingMail)?.id ?? null;
  }

  const nextMail = mails.slice(currentIndex + 1).find(isPendingMail);

  return (
    nextMail?.id ??
    mails.find((mail) => mail.id !== currentMailId && isPendingMail(mail))
      ?.id ??
    null
  );
};

/** Low-risk filing: a label Sloth proposed, still waiting for a human. */
export const isBatchLabelCandidate = (mail: InboxMailType) =>
  isPendingMail(mail) && Boolean(mail.proposedLabel);

export const toBatchLabelCandidates = (mails: InboxMailType[]) =>
  mails.filter(isBatchLabelCandidate);

/** What the agent did to a mail, in the same words across toast and log. */
export const toActionLabel = (mail: InboxMailType, draft?: string) => {
  if (draft !== undefined) return "Draft saved to Gmail";

  return mail.proposedLabel
    ? `Label: ${mail.proposedLabel}`
    : "Marked as reviewed";
};

export const toInboxLogEntry = (
  mail: InboxMailType,
  status: InboxLogStatusType,
  logId: string,
  draft?: string,
): InboxLogEntryType => ({
  id: logId,
  sender: mail.sender,
  subject: mail.subject,
  actionLabel: toActionLabel(mail, draft),
  status,
  timestamp: new Date().toISOString(),
});

const toActionItemTask = (
  mail: InboxMailType,
  actionItem: InboxActionItemType,
): InboxTaskType => ({
  id: `task-${mail.id}-${actionItem.id}`,
  mailId: mail.id,
  actionItemId: actionItem.id,
  label: actionItem.label,
  dueDate: actionItem.dueDate,
  dueGroup: actionItem.dueGroup,
  isCompleted: actionItem.isCompleted,
  sender: mail.sender,
  subject: mail.subject,
});

/** A mail can carry a deadline without a cleanly extracted item. */
const toDeadlineGroup = (mail: InboxMailType) =>
  mail.action === "DUE_TODAY" || mail.action === "OVERDUE"
    ? "today"
    : "upcoming";

const toDeadlineTask = (mail: InboxMailType): InboxTaskType => ({
  id: `task-${mail.id}-deadline`,
  mailId: mail.id,
  actionItemId: null,
  label: mail.summary,
  dueDate: mail.deadline,
  dueGroup: toDeadlineGroup(mail),
  isCompleted: Boolean(mail.isDeadlineTaskCompleted),
  sender: mail.sender,
  subject: mail.subject,
});

export const toInboxTasks = (mails: InboxMailType[]): InboxTaskType[] =>
  mails.flatMap((mail) => {
    const actionTasks = mail.actionItems.map((actionItem) =>
      toActionItemTask(mail, actionItem),
    );

    if (actionTasks.length > 0 || !mail.deadline) return actionTasks;

    return [toDeadlineTask(mail)];
  });

/** Task groups in display order; empty buckets are dropped. */
export const toInboxTaskSections = (
  mails: InboxMailType[],
): InboxTaskSectionType[] => {
  const tasks = toInboxTasks(mails.filter(isPendingMail));

  return INBOX_TASK_SECTIONS_DATA.map((section) => ({
    ...section,
    tasks: tasks.filter((task) => task.dueGroup === section.id),
  })).filter((section) => section.tasks.length > 0);
};

export const countOpenTasks = (mails: InboxMailType[]) =>
  toInboxTasks(mails.filter(isPendingMail)).filter((task) => !task.isCompleted)
    .length;
