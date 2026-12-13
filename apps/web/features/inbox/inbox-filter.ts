import { EMAIL_PRIORITIES, type EmailPriorityType } from "@repo/schemas";
import type { InboxFilterValueType } from "./inbox-filter.type";
import { INBOX_FILTER_VALUES, defaultInboxFilter } from "./inbox-filter-tabs";
import type { InboxMailSectionType, InboxMailType } from "./inbox.type";

type ActiveInboxFilterType = Exclude<InboxFilterValueType, "all">;

/**
 * Action signal lives on the `action` badge for now; when the API exposes
 * `requiresReply` / `deadline` these two selectors are the only things to swap.
 */
export const isReplyRequired = (mail: InboxMailType) =>
  mail.action === "REQUIRES_REPLY";

export const hasDeadline = (mail: InboxMailType) =>
  mail.action === "DUE_TODAY" ||
  mail.action === "DUE_TOMORROW" ||
  mail.action === "OVERDUE";

export const isDecisionNeeded = (mail: InboxMailType) =>
  isReplyRequired(mail) || hasDeadline(mail);

const FILTER_PREDICATES: Record<
  ActiveInboxFilterType,
  (mail: InboxMailType) => boolean
> = {
  requires_reply: isReplyRequired,
  deadline: hasDeadline,
  important: (mail) => mail.priority === "URGENT" || mail.priority === "HIGH",
  unread: (mail) => mail.unread,
};

const priorityRank = (priority: EmailPriorityType) =>
  EMAIL_PRIORITIES.indexOf(priority);

/** Urgent → High → Medium → Low, then oldest-first so neglected work floats up. */
const byPriorityThenOldest = (a: InboxMailType, b: InboxMailType) =>
  priorityRank(b.priority) - priorityRank(a.priority) ||
  Date.parse(a.receivedAt) - Date.parse(b.receivedAt);

export const parseInboxFilter = (value: string | null): InboxFilterValueType =>
  INBOX_FILTER_VALUES.find((filter) => filter === value) ?? defaultInboxFilter;

export const countInboxFilters = (
  mails: InboxMailType[],
): Record<InboxFilterValueType, number> => {
  const counts = Object.fromEntries(
    INBOX_FILTER_VALUES.map((filter) => [filter, 0]),
  ) as Record<InboxFilterValueType, number>;

  counts.all = mails.length;

  for (const mail of mails) {
    for (const filter of Object.keys(
      FILTER_PREDICATES,
    ) as ActiveInboxFilterType[]) {
      if (FILTER_PREDICATES[filter](mail)) counts[filter] += 1;
    }
  }

  return counts;
};

export const filterInboxMails = (
  mails: InboxMailType[],
  filter: InboxFilterValueType,
): InboxMailType[] => {
  const matching =
    filter === "all" ? mails : mails.filter(FILTER_PREDICATES[filter]);

  return [...matching].sort(byPriorityThenOldest);
};

/**
 * A specific filter renders one flat, prioritised list. `all` splits into the
 * two action buckets: things that need a human decision, and the rest.
 */
export const toInboxSections = (
  mails: InboxMailType[],
  filter: InboxFilterValueType,
): InboxMailSectionType[] => {
  if (filter !== "all") {
    return [
      { id: filter, label: null, mails: filterInboxMails(mails, filter) },
    ];
  }

  return [
    {
      id: "needs-decision",
      label: "Needs Your Decision",
      mails: filterInboxMails(mails.filter(isDecisionNeeded), "all"),
    },
    {
      id: "ready-to-label",
      label: "Ready to Label & Clear",
      mails: filterInboxMails(
        mails.filter((mail) => !isDecisionNeeded(mail)),
        "all",
      ),
    },
  ];
};
