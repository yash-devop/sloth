"use client";

import { TriageLabels } from "@/features/triage/components/queue/triage-labels";
import type { TriageLogEntryType } from "@/features/triage/types/triage.type";
import { IconCircleCheck, IconCircleX } from "@tabler/icons-react";

const TIMESTAMP_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

const formatTimestamp = (value: string) =>
  TIMESTAMP_FORMATTER.format(new Date(value));

export const AgentLogList = ({
  entries,
}: {
  entries: TriageLogEntryType[];
}) => (
  <div className="w-full">
    <div className="hidden grid-cols-[9.5rem_minmax(0,1fr)_minmax(0,13rem)_6.5rem] gap-3 border-b bg-muted/20 px-4 py-2 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase md:grid">
      <span>Timestamp</span>
      <span>Email</span>
      <span>Proposed action</span>
      <span>Status</span>
    </div>

    <ul className="divide-y">
      {entries.map((entry) => {
        const isApproved = entry.status === "approved";

        return (
          <li
            key={entry.id}
            className="grid gap-1.5 px-4 py-3 md:grid-cols-[9.5rem_minmax(0,1fr)_minmax(0,13rem)_6.5rem] md:items-center md:gap-3"
          >
            <time
              dateTime={entry.timestamp}
              className="text-[11px] tabular-nums text-muted-foreground"
            >
              {formatTimestamp(entry.timestamp)}
            </time>

            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-foreground">
                {entry.sender}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {entry.subject}
              </p>
            </div>

            <p className="truncate text-[12px] text-secondary-foreground">
              {entry.actionLabel}
            </p>

            <TriageLabels
              name={isApproved ? "Approved" : "Rejected"}
              variant={isApproved ? "success" : "danger"}
              icon={isApproved ? IconCircleCheck : IconCircleX}
              className="justify-self-start"
            />
          </li>
        );
      })}
    </ul>
  </div>
);
