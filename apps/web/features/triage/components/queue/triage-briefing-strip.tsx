"use client";

import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/cn";
import { IconChecks } from "@tabler/icons-react";

export const TriageBriefingStrip = ({
  requiresReply,
  readyToLabel,
  onBatchApprove,
  className,
}: {
  requiresReply: number;
  readyToLabel: number;
  onBatchApprove?: () => void;
  className?: string;
}) => (
  <div
    className={cn(
      "flex w-full items-center gap-2.5 border-b px-3 py-2 md:px-6",
      className,
    )}
  >
    <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
    <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
      <span className="hidden font-medium text-foreground sm:inline">
        Agent brief
      </span>
      <span aria-hidden className="hidden px-1.5 text-border sm:inline">
        ·
      </span>
      <span className="font-medium text-foreground">{requiresReply}</span> to
      reply
      <span aria-hidden className="px-1.5 text-border">
        ·
      </span>
      <span className="font-medium text-foreground">{readyToLabel}</span>{" "}
      low-risk to label
    </p>
    <Button
      variant="ghost"
      size="xs"
      onClick={onBatchApprove}
      className="shrink-0 cursor-pointer text-secondary-foreground hover:text-foreground"
    >
      <IconChecks />
      Batch approve
    </Button>
  </div>
);
