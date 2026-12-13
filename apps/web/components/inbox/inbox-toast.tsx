"use client";

import { IconCircleCheck } from "@tabler/icons-react";

export type InboxToastMessageType = {
  id: number;
  message: string;
};

export const InboxToast = ({ toast }: { toast: InboxToastMessageType }) => (
  <div
    role="status"
    aria-live="polite"
    className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4"
  >
    <div className="flex animate-in fade-in slide-in-from-bottom-2 items-center gap-2 rounded-full border border-border bg-popover px-3.5 py-2 text-xs font-medium text-popover-foreground shadow-lg duration-200">
      <IconCircleCheck className="size-4 shrink-0 text-primary" />
      <span className="truncate">{toast.message}</span>
    </div>
  </div>
);
