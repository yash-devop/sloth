import type {
  TriageFilterTabType,
  TriageFilterValueType,
} from "@/features/triage/types/triage-filter.type";

/** PRD US-3: All, Requires Reply, Tasks, Noise. */
export const TRIAGE_FILTER_VALUES = [
  "requires_reply",
  "tasks",
  "noise",
  "all",
] as const;

export const defaultTriageFilter: TriageFilterValueType = "requires_reply";

// Highest-signal category first so the default tab is the most actionable one.
export const TRIAGE_FILTER_TABS_DATA: TriageFilterTabType[] = [
  {
    name: "Requires Reply",
    value: "requires_reply",
    color: "var(--requiresReply)",
  },
  {
    name: "Tasks",
    value: "tasks",
    color: "var(--deadline)",
  },
  {
    name: "Noise",
    value: "noise",
    color: "var(--muted-foreground)",
  },
  {
    name: "All",
    value: "all",
    color: "var(--color-primary)",
  },
];
