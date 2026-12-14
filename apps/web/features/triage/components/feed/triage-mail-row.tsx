"use client";

import { Checkbox } from "@repo/ui/checkbox";
import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/cn";
import { IconClock } from "@tabler/icons-react";
import {
  TRIAGE_CATEGORY_BADGE_META,
  TRIAGE_PREPARED_ACTION_VISUALS_META,
  toTriageCategoryLabel,
  toTriagePreparedAction,
  toTriagePreparedActionLabel,
} from "@/features/triage/lib/triage-category";
import type { TriageMailType } from "@/features/triage/types/triage.type";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import { TriageLabels } from "./triage-labels";

export const TriageMailRow = ({
  mail,
  isSelected,
  isActive,
  onSelectedChange,
  onOpenMail,
  onExecuteAction,
}: {
  mail: TriageMailType;
  isSelected: boolean;
  isActive: boolean;
  onSelectedChange: () => void;
  onOpenMail: (mailId: string) => void;
  onExecuteAction: (mail: TriageMailType) => void;
}) => {
  const category = TRIAGE_CATEGORY_BADGE_META[mail.category];
  const preparedAction = toTriagePreparedAction(mail.category);
  const preparedActionVisuals =
    TRIAGE_PREPARED_ACTION_VISUALS_META[preparedAction];
  const PreparedActionIcon = preparedActionVisuals.icon;
  const preparedActionLabel = toTriagePreparedActionLabel(mail.category);

  const openMail = () => onOpenMail(mail.id);

  return (
    <EqualPadding
      className={cn(
        "group/row flex w-full items-start gap-3 transition-colors md:items-center",
        "hover:bg-muted/50",
        isSelected &&
          "bg-primary/25 hover:bg-primary/25 dark:bg-primary/10 hover:dark:bg-primary/10",
        isActive && !isSelected && "bg-muted/40",
      )}
    >
      <div className="flex shrink-0 items-center self-start pt-0.5 md:self-center md:pt-0">
        <Checkbox
          aria-label={`Select email from ${mail.sender}`}
          checked={isSelected}
          onCheckedChange={onSelectedChange}
          className="shrink-0 cursor-pointer"
        />
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-expanded={isActive}
        aria-haspopup="dialog"
        aria-label={`${mail.sender}: ${mail.summary}`}
        onClick={openMail}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openMail();
          }
        }}
        className="flex min-w-0 flex-1 cursor-pointer flex-col gap-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset md:flex-row md:items-center md:gap-4"
      >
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
              <TriageLabels
                name={mail.deadline}
                variant="warn"
                icon={IconClock}
                className="shrink-0"
              />
            ) : null}
          </div>
        </div>
      </div>

      {/* Right: category badge, prepared action, timestamp */}
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 md:w-64 md:flex-none">
        <TriageLabels
          name={toTriageCategoryLabel(mail.category)}
          variant={category.variant}
          icon={category.icon}
        />
        <Button
          variant={preparedActionVisuals.buttonVariant}
          size="xs"
          onClick={() => onExecuteAction(mail)}
          aria-label={`${preparedActionLabel}: ${mail.subject}`}
          className="cursor-pointer"
        >
          <PreparedActionIcon />
          {preparedActionLabel}
        </Button>
        <span className="w-12 text-right text-[10px] tabular-nums text-muted-foreground">
          {mail.time}
        </span>
      </div>
    </EqualPadding>
  );
};
