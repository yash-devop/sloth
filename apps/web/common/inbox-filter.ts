import { EMAIL_PRIORITIES, type EmailPriority } from "@repo/schemas";
import type { InboxMail } from "./inbox-mails";
import {
  INBOX_FILTER_VALUES,
  defaultInboxFilter,
  type InboxFilterValue,
} from "./inbox-tabs";

type ActiveInboxFilter = Exclude<InboxFilterValue, "all">;

/**
 * Action signal lives on the `action` badge for now; when the API exposes
 * `requiresReply` / `deadline` these two selectors are the only things to swap.
 */
export const mailNeedsReply = (mail: InboxMail) => mail.action === "NEEDS_REPLY";

export const mailHasDeadline = (mail: InboxMail) =>
  mail.action === "DUE_TODAY" ||
  mail.action === "DUE_TOMORROW" ||
  mail.action === "OVERDUE";

export const mailNeedsDecision = (mail: InboxMail) =>
  mailNeedsReply(mail) || mailHasDeadline(mail);

const FILTER_PREDICATES: Record<ActiveInboxFilter, (mail: InboxMail) => boolean> =
  {
    needs_reply: mailNeedsReply,
    deadline: mailHasDeadline,
    important: (mail) =>
      mail.priority === "URGENT" || mail.priority === "HIGH",
    unread: (mail) => mail.unread,
  };

const priorityRank = (priority: EmailPriority) =>
  EMAIL_PRIORITIES.indexOf(priority);

/** Urgent → High → Medium → Low, then oldest-first so neglected work floats up. */
const byPriorityThenOldest = (a: InboxMail, b: InboxMail) =>
  priorityRank(b.priority) - priorityRank(a.priority) ||
  Date.parse(a.receivedAt) - Date.parse(b.receivedAt);

export const parseInboxFilter = (value: string | null): InboxFilterValue =>
  INBOX_FILTER_VALUES.find((filter) => filter === value) ??
  defaultInboxFilter;

export const countInboxFilters = (
  mails: InboxMail[],
): Record<InboxFilterValue, number> => {
  const counts = Object.fromEntries(
    INBOX_FILTER_VALUES.map((filter) => [filter, 0]),
  ) as Record<InboxFilterValue, number>;

  counts.all = mails.length;

  for (const mail of mails) {
    for (const filter of Object.keys(FILTER_PREDICATES) as ActiveInboxFilter[]) {
      if (FILTER_PREDICATES[filter](mail)) counts[filter] += 1;
    }
  }

  return counts;
};

export type InboxMailSection = {
  id: string;
  label: string | null;
  mails: InboxMail[];
};

export const filterInboxMails = (
  mails: InboxMail[],
  filter: InboxFilterValue,
): InboxMail[] => {
  const matching =
    filter === "all" ? mails : mails.filter(FILTER_PREDICATES[filter]);

  return [...matching].sort(byPriorityThenOldest);
};

/**
 * A specific filter renders one flat, prioritised list. `all` splits into the
 * two action buckets: things that need a human decision, and the rest.
 */
export const toInboxSections = (
  mails: InboxMail[],
  filter: InboxFilterValue,
): InboxMailSection[] => {
  if (filter !== "all") {
    return [
      { id: filter, label: null, mails: filterInboxMails(mails, filter) },
    ];
  }

  return [
    {
      id: "needs-decision",
      label: "Needs Your Decision",
      mails: filterInboxMails(
        mails.filter(mailNeedsDecision),
        "all",
      ),
    },
    {
      id: "ready-to-label",
      label: "Ready to Label & Clear",
      mails: filterInboxMails(
        mails.filter((mail) => !mailNeedsDecision(mail)),
        "all",
      ),
    },
  ];
};
