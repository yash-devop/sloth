import type { TriageTaskSectionMetaType } from "@/features/triage/types/triage.type";

export const TRIAGE_TASK_SECTIONS_DATA: TriageTaskSectionMetaType[] = [
  { id: "today", label: "Due Today / Overdue" },
  { id: "upcoming", label: "Upcoming" },
  { id: "none", label: "No Due Date" },
];
