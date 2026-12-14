"use client";

import { TriageLabels } from "@/features/triage/components/queue/triage-labels";
import type { TriageTaskType } from "@/features/triage/types/triage.type";
import { Button } from "@repo/ui/button";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/cn";
import { IconArrowUpRight, IconCalendarEvent } from "@tabler/icons-react";

export const TaskRow = ({
  task,
  onToggle,
  onViewMail,
}: {
  task: TriageTaskType;
  onToggle: () => void;
  onViewMail: () => void;
}) => (
  <div
    className={cn(
      "flex items-start gap-3 border-b px-3 py-3 transition-colors last:border-b-0 md:px-6",
      "hover:bg-muted/40",
    )}
  >
    <Checkbox
      aria-label={task.label}
      checked={task.isCompleted}
      onCheckedChange={onToggle}
      className="mt-0.5 shrink-0 cursor-pointer"
    />

    <div className="min-w-0 flex-1">
      <p
        className={cn(
          "text-[13px] leading-snug text-foreground",
          task.isCompleted && "text-muted-foreground line-through",
        )}
      >
        {task.label}
      </p>

      <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-muted-foreground">
        <span className="truncate font-medium text-secondary-foreground">
          {task.sender}
        </span>
        <span aria-hidden className="text-border">
          ·
        </span>
        <span className="truncate">{task.subject}</span>
        {task.dueDate ? (
          <TriageLabels
            name={task.dueDate}
            variant="warn"
            icon={IconCalendarEvent}
            className="ml-0.5 shrink-0"
          />
        ) : null}
      </div>
    </div>

    <Button
      variant="ghost"
      size="xs"
      onClick={onViewMail}
      className="shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
    >
      View Email
      <IconArrowUpRight />
    </Button>
  </div>
);
