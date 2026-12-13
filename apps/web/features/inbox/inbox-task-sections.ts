import type { InboxTaskSectionMetaType } from "./inbox.type";

export const INBOX_TASK_SECTIONS_DATA: InboxTaskSectionMetaType[] = [
  { id: "today", label: "Due Today / Overdue" },
  { id: "upcoming", label: "Upcoming" },
  { id: "none", label: "No Due Date" },
];
