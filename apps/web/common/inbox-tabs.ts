export const defaultInboxFilter = "needs_reply";

export type InboxFilterTab = {
  name: string;
  value: string;
  count: string;
  color: string;
};

// Ordered by urgency: highest-signal work first so the default tab is the most actionable one.
export const inboxFilterTabs: InboxFilterTab[] = [
  {
    name: "Needs reply",
    value: "needs_reply",
    count: "55",
    color: "var(--needsReply)",
  },
  {
    name: "Deadline",
    value: "deadline",
    count: "10",
    color: "var(--deadline)",
  },
  {
    name: "Important",
    value: "important",
    count: "221",
    color: "var(--important)",
  },
  {
    name: "Unread",
    value: "unread",
    count: "42",
    color: "var(--unread)",
  },
  {
    name: "All",
    value: "all",
    count: "4203",
    color: "var(--color-primary)",
  },
];

