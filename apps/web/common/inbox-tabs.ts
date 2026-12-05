export type InboxFilterTab = {
  name: string;
  value: string;
  count: string;
  color: string;
};
export const inboxFilterTabs: InboxFilterTab[] = [
  {
    name: "All",
    value: "all",
    count: "4203",
    color: "var(--color-primary)",
  },
  {
    name: "Unread",
    value: "unread",
    count: "42",
    color: "var(--unread)",
  },
  {
    name: "Important",
    value: "important",
    count: "221",
    color: "var(--important)",
  },
  {
    name: "Needs reply",
    count: "55",
    value: "needs_reply",
    color: "var(--needsReply)",
  },
  {
    name: "Deadline",
    value: "deadline",
    count: "10",
    color: "var(--deadline)",
  },
];
