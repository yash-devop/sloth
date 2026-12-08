import type {
  InboxFilterTabType,
  InboxFilterValueType,
} from "./inbox-filter.type";

export const INBOX_FILTER_VALUES = [
  "needs_reply",
  "deadline",
  "important",
  "unread",
  "all",
] as const;

export const defaultInboxFilter: InboxFilterValueType = "needs_reply";

// Ordered by urgency: highest-signal work first so the default tab is the most actionable one.
export const INBOX_FILTER_TABS_DATA: InboxFilterTabType[] = [
  {
    name: "Needs reply",
    value: "needs_reply",
    color: "var(--needsReply)",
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
