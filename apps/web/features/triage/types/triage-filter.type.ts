import type { TRIAGE_FILTER_VALUES } from "@/features/triage/lib/triage-filter-tabs";

export type TriageFilterValueType = (typeof TRIAGE_FILTER_VALUES)[number];

export type TriageFilterTabType = {
  name: string;
  value: TriageFilterValueType;
  color: string;
};

export type TriageFilterTabWithCountType = TriageFilterTabType & {
  count: number;
};
