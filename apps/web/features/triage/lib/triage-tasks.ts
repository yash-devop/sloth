import type {
  TriageActionItemType,
  TriageMailType,
  TriageTaskDueGroupType,
  TriageTaskSectionType,
  TriageTaskType,
} from "@/features/triage/types/triage.type";
import { isPendingMail } from "./triage-feed";
import { TRIAGE_TASK_SECTIONS_DATA } from "./triage-task-sections";

const toActionItemTask = (
  mail: TriageMailType,
  actionItem: TriageActionItemType,
): TriageTaskType => ({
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
const toDeadlineGroup = (mail: TriageMailType): TriageTaskDueGroupType =>
  mail.deadlineGroup ?? (mail.deadline ? "upcoming" : "none");

const toDeadlineTask = (mail: TriageMailType): TriageTaskType => ({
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

export const toTriageTasks = (mails: TriageMailType[]): TriageTaskType[] =>
  mails.flatMap((mail) => {
    const actionTasks = mail.actionItems.map((actionItem) =>
      toActionItemTask(mail, actionItem),
    );

    if (actionTasks.length > 0 || !mail.deadline) return actionTasks;

    return [toDeadlineTask(mail)];
  });

/** Task groups in display order; empty groups are dropped. */
export const toTriageTaskSections = (
  mails: TriageMailType[],
): TriageTaskSectionType[] => {
  const tasks = toTriageTasks(mails.filter(isPendingMail));

  return TRIAGE_TASK_SECTIONS_DATA.map((section) => ({
    ...section,
    tasks: tasks.filter((task) => task.dueGroup === section.id),
  })).filter((section) => section.tasks.length > 0);
};

export const countOpenTasks = (mails: TriageMailType[]) =>
  toTriageTasks(mails.filter(isPendingMail)).filter((task) => !task.isCompleted)
    .length;
