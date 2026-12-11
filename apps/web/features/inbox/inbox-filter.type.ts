import type { INBOX_FILTER_VALUES } from "./inbox-filter-tabs";

export type InboxFilterValueType = (typeof INBOX_FILTER_VALUES)[number];

export type InboxFilterTabType = {
  name: string;
  value: InboxFilterValueType;
  color: string;
};

export type InboxFilterTabWithCountType = InboxFilterTabType & {
  count: number;
};
