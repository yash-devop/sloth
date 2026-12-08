"use client";

import type { EmailPriorityType } from "@repo/schemas";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/cn";
import { IconUrgent } from "@tabler/icons-react";
import type { ComponentType } from "react";
import { useState } from "react";
import type {
  EmailActionBadgeType,
  InboxMailType,
} from "@/features/inbox/inbox.type";
import {
  PriorityHighIcon,
  PriorityLowIcon,
  PriorityMediumIcon,
} from "@/components/icons";
import { EqualPadding } from "../wrappers/equal-padding";
import { InboxLabels } from "./inbox-labels";

const PRIORITY_BADGE_META: Record<
  EmailPriorityType,
  {
    label: string;
    variant: "low" | "medium" | "high" | "urgent";
    icon: ComponentType<{ className?: string }>;
  }
> = {
  LOW: { label: "Low", variant: "low", icon: PriorityLowIcon },
  MEDIUM: { label: "Medium", variant: "medium", icon: PriorityMediumIcon },
  HIGH: { label: "High", variant: "high", icon: PriorityHighIcon },
  URGENT: { label: "Urgent", variant: "urgent", icon: IconUrgent },
};

const ACTION_BADGE_META: Record<
  EmailActionBadgeType,
  { label: string; variant: "info" | "warn" | "error" }
> = {
  NEEDS_REPLY: { label: "Needs reply", variant: "info" },
  DUE_TODAY: { label: "Due today", variant: "warn" },
  DUE_TOMORROW: { label: "Due tomorrow", variant: "warn" },
  OVERDUE: { label: "Overdue", variant: "error" },
};

export const InboxMailRow = ({
  mail,
  selected,
  onSelectedChange,
}: {
  mail: InboxMailType;
  selected: boolean;
  onSelectedChange: () => void;
}) => {
  const [opened, setOpened] = useState(false);

  const action = mail.action ? ACTION_BADGE_META[mail.action] : null;
  const priority = PRIORITY_BADGE_META[mail.priority];

  const openMail = () => setOpened(true);

  return (
    <EqualPadding
      role="button"
      tabIndex={0}
      aria-expanded={opened}
      aria-label={`${mail.sender}: ${mail.subject}`}
      onClick={openMail}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openMail();
        }
      }}
      className={cn(
        "group/row flex w-full cursor-pointer items-center gap-3 outline-none transition-colors",
        "hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset",
        selected &&
          "bg-primary/25 hover:bg-primary/25 dark:bg-primary/10 hover:dark:bg-primary/10",
        opened && !selected && "bg-muted/40",
      )}
    >
      <div
        className="flex shrink-0 items-center"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <Checkbox
          aria-label={`Select email from ${mail.sender}`}
          checked={selected}
          onCheckedChange={onSelectedChange}
          className="shrink-0 cursor-pointer"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-center md:gap-3">
        <div className="flex items-center justify-between gap-2 md:contents">
          <div className="flex min-w-0 flex-1 items-center md:w-full md:max-w-[210px] md:flex-none">
            <span
              className={cn(
                "flex items-center gap-1.5 text-[13px] truncate min-w-0",
                mail.unread
                  ? "font-semibold"
                  : "font-medium text-secondary-foreground",
              )}
            >
              {mail.unread && (
                <span
                  aria-hidden
                  className="size-1.25 shrink-0 rounded-full bg-primary md:hidden"
                />
              )}
              {mail.sender}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 md:order-3">
            <InboxLabels
              name={priority.label}
              variant={priority.variant}
              icon={priority.icon}
            />
            {action && (
              <InboxLabels name={action.label} variant={action.variant} />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 md:contents">
          <div className="flex min-w-0 flex-1 items-center relative md:order-2">
            {mail.unread && (
              <span
                aria-hidden
                className="size-1.25 shrink-0 rounded-full bg-primary absolute hidden md:block"
              />
            )}
            <span
              className={cn(
                "truncate text-xs md:ml-4",
                mail.unread
                  ? "text-foreground font-semibold"
                  : "text-foreground/90",
              )}
            >
              {mail.subject}
              <span className={"text-muted-foreground/90 font-normal"}>
                {" - "}
                {mail.shortMessagePreview}
              </span>
            </span>
          </div>
          <span className="flex shrink-0 items-center justify-end text-[10px] text-muted-foreground md:order-4 md:w-full md:max-w-[70px]">
            {mail.time}
          </span>
        </div>
      </div>
    </EqualPadding>
  );
};
