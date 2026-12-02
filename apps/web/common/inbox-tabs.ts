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
    color: "#FFD400",
  },
  {
    name: "Important",
    value: "important",
    count: "221",
    color: "#17DCC2",
  },
  {
    name: "Needs reply",
    count: "55",
    value: "needs_reply",
    color: "#177DDC",
  },
  {
    name: "Deadline",
    value: "deadline",
    count: "10",
    color: "#E33500",
  },
];
