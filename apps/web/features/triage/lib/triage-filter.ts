import { EMAIL_PRIORITIES, type EmailPriorityType } from "@repo/schemas";
import type { TriageFilterValueType } from "@/features/triage/types/triage-filter.type";
import type {
  TriageMailSectionType,
  TriageMailType,
} from "@/features/triage/types/triage.type";
import {
  TRIAGE_FILTER_VALUES,
  defaultTriageFilter,
} from "./triage-filter-tabs";

type ActiveTriageFilterType = Exclude<TriageFilterValueType, "all">;

/**
 * Action signal lives on the `action` badge for now; when the API exposes
 * `requiresReply` / `deadline` these two selectors are the only things to swap.
 */
export const isReplyRequired = (mail: TriageMailType) =>
  mail.action === "REQUIRES_REPLY";

export const hasDeadline = (mail: TriageMailType) =>
  mail.action === "DUE_TODAY" ||
  mail.action === "DUE_TOMORROW" ||
  mail.action === "OVERDUE";

export const isDecisionNeeded = (mail: TriageMailType) =>
  isReplyRequired(mail) || hasDeadline(mail);

const FILTER_PREDICATES: Record<
  ActiveTriageFilterType,
  (mail: TriageMailType) => boolean
> = {
  requires_reply: isReplyRequired,
  deadline: hasDeadline,
  important: (mail) => mail.priority === "URGENT" || mail.priority === "HIGH",
  unread: (mail) => mail.unread,
};

const priorityRank = (priority: EmailPriorityType) =>
  EMAIL_PRIORITIES.indexOf(priority);

/** Urgent → High → Medium → Low, then oldest-first so neglected work floats up. */
const byPriorityThenOldest = (a: TriageMailType, b: TriageMailType) =>
  priorityRank(b.priority) - priorityRank(a.priority) ||
  Date.parse(a.receivedAt) - Date.parse(b.receivedAt);

export const parseTriageFilter = (
  value: string | null,
): TriageFilterValueType =>
  TRIAGE_FILTER_VALUES.find((filter) => filter === value) ??
  defaultTriageFilter;

export const countTriageFilters = (
  mails: TriageMailType[],
): Record<TriageFilterValueType, number> => {
  const counts = Object.fromEntries(
    TRIAGE_FILTER_VALUES.map((filter) => [filter, 0]),
  ) as Record<TriageFilterValueType, number>;

  counts.all = mails.length;

  for (const mail of mails) {
    for (const filter of Object.keys(
      FILTER_PREDICATES,
    ) as ActiveTriageFilterType[]) {
      if (FILTER_PREDICATES[filter](mail)) counts[filter] += 1;
    }
  }

  return counts;
};

export const filterTriageMails = (
  mails: TriageMailType[],
  filter: TriageFilterValueType,
): TriageMailType[] => {
  const matching =
    filter === "all" ? mails : mails.filter(FILTER_PREDICATES[filter]);

  return [...matching].sort(byPriorityThenOldest);
};

/**
 * A specific filter renders one flat, prioritised list. `all` splits into the
 * two action buckets: things that need a human decision, and the rest.
 */
export const toTriageSections = (
  mails: TriageMailType[],
  filter: TriageFilterValueType,
): TriageMailSectionType[] => {
  if (filter !== "all") {
    return [
      { id: filter, label: null, mails: filterTriageMails(mails, filter) },
    ];
  }

  return [
    {
      id: "needs-decision",
      label: "Needs Your Decision",
      mails: filterTriageMails(mails.filter(isDecisionNeeded), "all"),
    },
    {
      id: "ready-to-label",
      label: "Ready to Label & Clear",
      mails: filterTriageMails(
        mails.filter((mail) => !isDecisionNeeded(mail)),
        "all",
      ),
    },
  ];
};
