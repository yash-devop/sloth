import type {
  TriageFilterTabType,
  TriageFilterValueType,
} from "@/features/triage/types/triage-filter.type";

export const TRIAGE_FILTER_VALUES = [
  "requires_reply",
  "deadline",
  "important",
  "unread",
  "all",
] as const;

export const defaultTriageFilter: TriageFilterValueType = "requires_reply";

// Ordered by urgency: highest-signal work first so the default tab is the most actionable one.
export const TRIAGE_FILTER_TABS_DATA: TriageFilterTabType[] = [
  {
    name: "Requires reply",
    value: "requires_reply",
    color: "var(--requiresReply)",
  },
  {
    name: "Deadline",
    value: "deadline",
    color: "var(--deadline)",
  },
  {
    name: "Important",
    value: "important",
    color: "var(--important)",
  },
  {
    name: "Unread",
    value: "unread",
    color: "var(--unread)",
  },
  {
    name: "All",
    value: "all",
    color: "var(--color-primary)",
  },
];
