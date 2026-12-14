"use client";

import { IconCircleCheck } from "@tabler/icons-react";

export const TasksEmptyState = ({ hasTasks }: { hasTasks: boolean }) => (
  <div className="flex w-full flex-col items-center justify-center gap-2 px-6 py-16 text-center">
    <span className="flex size-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
      <IconCircleCheck className="size-5" />
    </span>

    <p className="text-sm font-medium text-foreground">
      {hasTasks ? "All tasks are done" : "No tasks extracted yet"}
    </p>
    <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
      {hasTasks
        ? "Every commitment Sloth found is checked off. New tasks appear here as your inbox gets triaged."
        : "When Sloth spots a deadline or an action item in a thread, it lands here so you can track it."}
    </p>
  </div>
);
