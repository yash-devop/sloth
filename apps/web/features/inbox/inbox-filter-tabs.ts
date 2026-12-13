import type {
  InboxFilterTabType,
  InboxFilterValueType,
} from "./inbox-filter.type";

export const INBOX_FILTER_VALUES = [
  "requires_reply",
  "deadline",
  "important",
  "unread",
  "all",
] as const;

export const defaultInboxFilter: InboxFilterValueType = "requires_reply";

// Ordered by urgency: highest-signal work first so the default tab is the most actionable one.
export const INBOX_FILTER_TABS_DATA: InboxFilterTabType[] = [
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
