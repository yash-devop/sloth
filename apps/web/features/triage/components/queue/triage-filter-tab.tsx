"use client";
import type { TriageFilterTabWithCountType } from "@/features/triage/types/triage-filter.type";
import { cn } from "@repo/ui/cn";
import { TabsTrigger } from "@repo/ui/tabs";
import React from "react";

const triggerClass = cn(
  "group-data-horizontal/tabs:after:bottom-[-14px] text-xs flex items-center cursor-pointer py-1 pl-2 pr-1 h-[29px]!",
);

const activeTriggerClass = cn(
  "h-7 py-1 pl-2 pr-1 rounded-full",
  "group-data-[variant=line]/tabs-list:data-active:border-border group-data-[variant=line]/tabs-list:data-active:bg-input/30",
  "dark:group-data-[variant=line]/tabs-list:data-active:border-border dark:group-data-[variant=line]/tabs-list:data-active:bg-input/30",
);

const mobileTabClass = cn(
  "relative inline-flex items-center justify-center gap-1.5 rounded-full border border-transparent text-xs font-medium whitespace-nowrap text-foreground/60 transition-colors hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground cursor-pointer py-1 pl-2 pr-1 h-[29px]",
  "after:absolute after:inset-x-0 after:bottom-[-10px] after:h-0.5 after:bg-foreground after:opacity-0 after:transition-opacity",
);

const mobileActiveTabClass = cn(
  "border-border bg-input/30 text-foreground dark:border-border dark:bg-input/30 dark:text-foreground after:opacity-100",
);

const TriageTabContent = ({ tab }: { tab: TriageFilterTabWithCountType }) => (
  <>
    <div
      className="size-1 rounded-full bg-primary shrink-0"
      style={{ backgroundColor: tab.color }}
    />
    <span className="font-medium">{tab.name}</span>
    <div className="bg-secondary h-full rounded-full border px-1 py-1 text-[11px] flex items-center justify-center shrink-0">
      {tab.count}
    </div>
  </>
);

export const TriageTabTrigger = ({
  tab,
  isActive,
  className,
  ...props
}: Omit<React.ComponentProps<typeof TabsTrigger>, "value" | "children"> & {
  tab: TriageFilterTabWithCountType;
  isActive: boolean;
}) => (
  <TabsTrigger
    value={tab.value}
    className={cn(triggerClass, isActive && activeTriggerClass, className)}
    {...props}
  >
    <TriageTabContent tab={tab} />
  </TabsTrigger>
);

export const TriageMobileTab = ({
  tab,
  isActive,
  onValueChange,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "children" | "onClick" | "type"> & {
  tab: TriageFilterTabWithCountType;
  isActive: boolean;
  onValueChange: (value: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={isActive}
    onClick={() => onValueChange(tab.value)}
    className={cn(mobileTabClass, isActive && mobileActiveTabClass, className)}
    {...props}
  >
    <TriageTabContent tab={tab} />
  </button>
);
