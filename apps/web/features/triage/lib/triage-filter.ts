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

/** Category predicates follow the PRD enum; no other classification is consulted. */
export const isReplyRequired = (mail: TriageMailType) =>
  mail.category === "REQUIRES_REPLY";

export const isTaskMail = (mail: TriageMailType) =>
  mail.category === "ACTION_TASK";

export const isNoiseMail = (mail: TriageMailType) => mail.category === "NOISE";

/** FYI and NOISE both resolve to ARCHIVE, so neither needs a human reply. */
export const isArchiveableMail = (mail: TriageMailType) =>
  mail.category === "FYI" || mail.category === "NOISE";

/** Categories that need a decision: reply now or extract a task. */
export const isDecisionNeeded = (mail: TriageMailType) =>
  !isArchiveableMail(mail);

const FILTER_PREDICATES: Record<
  ActiveTriageFilterType,
  (mail: TriageMailType) => boolean
> = {
  requires_reply: isReplyRequired,
  tasks: isTaskMail,
  noise: isNoiseMail,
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
 * two PRD outcomes: things that need a human decision, and things to archive.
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
      id: "ready-to-archive",
      label: "Ready to Archive",
      mails: filterTriageMails(mails.filter(isArchiveableMail), "all"),
    },
  ];
};
