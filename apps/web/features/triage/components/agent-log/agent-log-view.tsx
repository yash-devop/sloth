"use client";

import { EqualPadding } from "@/components/wrappers/equal-padding";
import { PageWrapper } from "@/components/wrappers/page-wrapper";
import { toBatchLabelCandidates } from "@/features/triage/lib/triage-queue";
import { useTriage } from "@/features/triage/hooks/use-triage";
import { useMemo } from "react";
import { AgentLogList } from "./agent-log-list";
import { BatchSweepCard } from "./batch-sweep-card";

export const AgentLogView = () => {
  const { mails, logEntries, batchApproveMails } = useTriage();

  const candidates = useMemo(() => toBatchLabelCandidates(mails), [mails]);
  const approvedCount = logEntries.filter(
    (entry) => entry.status === "approved",
  ).length;
  const rejectedCount = logEntries.length - approvedCount;

  return (
    <PageWrapper
      title="Agent Log"
      extras={
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {approvedCount} approved · {rejectedCount} rejected
        </span>
      }
    >
      <div className="flex w-full flex-col gap-4 border-t p-3 md:p-6">
        <BatchSweepCard
          candidates={candidates}
          onBatchApprove={batchApproveMails}
        />

        <section className="w-full overflow-hidden rounded-xl border">
          <header className="flex items-center justify-between gap-3 border-b bg-muted/20 p-4">
            <h2 className="text-[11px] font-semibold tracking-wide text-secondary-foreground uppercase">
              Execution audit trail
            </h2>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {logEntries.length} events
            </span>
          </header>

          {logEntries.length > 0 ? (
            <AgentLogList entries={logEntries} />
          ) : (
            <p className="px-4 py-10 text-center text-[13px] text-muted-foreground">
              Nothing has been approved or rejected yet. Sweeps show up here the
              moment they run.
            </p>
          )}
        </section>

        <EqualPadding className="w-full">
          <p className="text-[11px] text-muted-foreground">
            This log is local demo state — approvals and rejections are not sent
            to Gmail yet.
          </p>
        </EqualPadding>
      </div>
    </PageWrapper>
  );
};
