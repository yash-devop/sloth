"use client";

import { EMAIL_PRIORITY_META, type EmailPriorityType } from "@repo/schemas";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/cn";
import {
  IconChecklist,
  IconClock,
  IconPencil,
  IconTag,
  IconUrgent,
} from "@tabler/icons-react";
import type { ComponentType } from "react";
import { useState } from "react";
import {
  PriorityHighIcon,
  PriorityLowIcon,
  PriorityMediumIcon,
} from "@/components/icons";
import type { InboxMailType } from "@/features/inbox/inbox.type";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import { InboxLabels } from "./inbox-labels";

const PRIORITY_BADGE_META: Record<
  EmailPriorityType,
  {
    variant: "low" | "medium" | "high" | "urgent";
    icon: ComponentType<{ className?: string }>;
  }
> = {
  LOW: { variant: "low", icon: PriorityLowIcon },
  MEDIUM: { variant: "medium", icon: PriorityMediumIcon },
  HIGH: { variant: "high", icon: PriorityHighIcon },
  URGENT: { variant: "urgent", icon: IconUrgent },
};

type PreparedActionType = {
  label: string;
  variant: "info" | "neutral" | "success";
  icon: ComponentType<{ className?: string }>;
};

/**
 * One badge per row: a prepared reply beats a proposed label, and extracted
 * tasks only surface when Sloth did not draft anything.
 */
const toPreparedAction = (mail: InboxMailType): PreparedActionType | null => {
  if (mail.draft) {
    return { label: "Draft ready", variant: "info", icon: IconPencil };
  }

  if (mail.proposedLabel) {
    return { label: mail.proposedLabel, variant: "neutral", icon: IconTag };
  }

  if (mail.hasActionItems || mail.deadline) {
    return { label: "Task extracted", variant: "success", icon: IconChecklist };
  }

  return null;
};

export const InboxMailRow = ({
  mail,
  isSelected,
  onSelectedChange,
}: {
  mail: InboxMailType;
  isSelected: boolean;
  onSelectedChange: () => void;
}) => {
  const [opened, setOpened] = useState(false);

  const priority = PRIORITY_BADGE_META[mail.priority];
  const priorityLabel = EMAIL_PRIORITY_META[mail.priority].label;
  const preparedAction = toPreparedAction(mail);

  const openMail = () => setOpened(true);

  return (
    <EqualPadding
      role="button"
      tabIndex={0}
      aria-expanded={opened}
      aria-label={`${mail.sender}: ${mail.summary}`}
      onClick={openMail}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openMail();
        }
      }}
      className={cn(
        "group/row flex w-full cursor-pointer items-start gap-3 outline-none transition-colors md:items-center",
        "hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset",
        isSelected &&
          "bg-primary/25 hover:bg-primary/25 dark:bg-primary/10 hover:dark:bg-primary/10",
        opened && !isSelected && "bg-muted/40",
      )}
    >
      <div
        className="flex shrink-0 items-center self-start pt-0.5 md:self-center md:pt-0"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <Checkbox
          aria-label={`Select email from ${mail.sender}`}
          checked={isSelected}
          onCheckedChange={onSelectedChange}
          className="shrink-0 cursor-pointer"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-center md:gap-4">
        {/* Left: sender */}
        <div className="flex min-w-0 items-center gap-1.5 md:w-40 md:flex-none">
          <span
            aria-hidden
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              mail.unread ? "bg-primary" : "bg-transparent",
            )}
          />
          <span
            className={cn(
              "truncate text-[13px]",
              mail.unread
                ? "font-semibold"
                : "font-medium text-secondary-foreground",
            )}
          >
            {mail.sender}
          </span>
        </div>

        {/* Center: AI summary, then subject + deadline */}
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "truncate text-[13px] leading-snug",
              mail.unread
                ? "font-semibold text-foreground"
                : "font-medium text-foreground/90",
            )}
          >
            {mail.summary}
          </p>
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[11px] text-muted-foreground">
              {mail.subject}
            </span>
            {mail.deadline ? (
              <InboxLabels
                name={mail.deadline}
                variant="warn"
                icon={IconClock}
                className="shrink-0"
              />
            ) : null}
          </div>
        </div>

        {/* Right: priority, prepared action, timestamp */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 md:w-60 md:flex-none md:flex-nowrap md:justify-end">
          <div className="flex flex-wrap items-center gap-1.5 md:flex-nowrap md:justify-end">
            <InboxLabels
              name={priorityLabel}
              variant={priority.variant}
              icon={priority.icon}
            />
            {preparedAction ? (
              <InboxLabels
                name={preparedAction.label}
                variant={preparedAction.variant}
                icon={preparedAction.icon}
              />
            ) : null}
          </div>
          <span className="ml-auto shrink-0 text-[10px] tabular-nums text-muted-foreground md:ml-0 md:w-12 md:text-right">
            {mail.time}
          </span>
        </div>
      </div>
    </EqualPadding>
  );
};
