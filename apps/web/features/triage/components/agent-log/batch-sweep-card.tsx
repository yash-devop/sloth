"use client";

import { TriageLabels } from "@/features/triage/components/queue/triage-labels";
import type { TriageMailType } from "@/features/triage/types/triage.type";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@repo/ui/accordion";
import { Button } from "@repo/ui/button";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/cn";
import { IconSparkles, IconTag } from "@tabler/icons-react";
import { useState } from "react";

export const BatchSweepCard = ({
  candidates,
  onBatchApprove,
}: {
  candidates: TriageMailType[];
  onBatchApprove: (mailIds: string[]) => void;
}) => {
  /**
   * Selection is stored as exclusions so newly pending suggestions arrive
   * pre-checked without a syncing effect.
   */
  const [deselectedIds, setDeselectedIds] = useState<string[]>([]);
  const checkedCandidates = candidates.filter(
    (candidate) => !deselectedIds.includes(candidate.id),
  );

  const toggleCandidate = (mailId: string) =>
    setDeselectedIds((current) =>
      current.includes(mailId)
        ? current.filter((id) => id !== mailId)
        : [...current, mailId],
    );

  return (
    <section className="w-full overflow-hidden rounded-xl border">
      <header className="flex flex-col gap-3 border-b bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <IconSparkles className="size-4 shrink-0 text-primary" />
            <h2 className="text-[11px] font-semibold tracking-wide text-secondary-foreground uppercase">
              Pending batch sweep
            </h2>
          </div>
          <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
            {candidates.length === 0
              ? "No low-risk label suggestions are waiting."
              : `${candidates.length} low-risk label suggestions. Nothing is applied until you approve.`}
          </p>
        </div>

        <Button
          onClick={() =>
            onBatchApprove(checkedCandidates.map((candidate) => candidate.id))
          }
          disabled={checkedCandidates.length === 0}
          className="w-full shrink-0 cursor-pointer sm:w-auto"
        >
          Batch Approve ({checkedCandidates.length})
        </Button>
      </header>

      {candidates.length > 0 ? (
        <Accordion className="px-4">
          <AccordionItem value="batch-preview">
            <AccordionTrigger className="text-[13px]">
              Preview suggestions
              <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">
                {checkedCandidates.length} of {candidates.length} selected
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="flex flex-col">
                {candidates.map((candidate) => {
                  const isChecked = !deselectedIds.includes(candidate.id);

                  return (
                    <li key={candidate.id}>
                      <label
                        className={cn(
                          "-mx-1 flex cursor-pointer items-start gap-2.5 rounded-lg px-1 py-2 transition-colors hover:bg-muted/60",
                          !isChecked && "opacity-60",
                        )}
                      >
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={() => toggleCandidate(candidate.id)}
                          aria-label={`Include ${candidate.subject}`}
                          className="mt-0.5"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] text-foreground">
                            {candidate.subject}
                          </span>
                          <span className="mt-1 flex min-w-0 items-center gap-1.5">
                            <span className="truncate text-[11px] text-muted-foreground">
                              {candidate.sender}
                            </span>
                            {candidate.proposedLabel ? (
                              <TriageLabels
                                name={candidate.proposedLabel}
                                variant="neutral"
                                icon={IconTag}
                                className="shrink-0"
                              />
                            ) : null}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : null}
    </section>
  );
};
