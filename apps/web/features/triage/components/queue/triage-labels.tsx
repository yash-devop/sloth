import { cn } from "@repo/ui/cn";
import { cva, type VariantProps } from "@repo/ui/cva";
import type { ComponentType } from "react";

/**
 * Shared status pill for triage rows and the surfaces that follow them.
 *
 * One geometry for every variant — same height, padding, border width, type
 * scale and radius — so rows keep an even baseline no matter which badge sits
 * in them. Only hue changes, and each hue means exactly one thing:
 *
 * - gray    → neutral / filing (`Sloth/...` labels, low priority)
 * - sky     → medium priority
 * - amber   → time pressure (high priority, deadlines)
 * - red     → critical (urgent priority, failures)
 * - indigo  → Sloth wrote something (a prepared reply)
 * - emerald → Sloth extracted something (tasks, action items)
 *
 * Filled = ranking/status the agent assigned, outlined = metadata attached to
 * the email. That split is why `high` is filled amber while `warn` (deadline)
 * is outlined amber: same urgency family, different kind of signal.
 *
 * Text shades are picked for AA contrast at 11px: 700s on a 10% tint in light
 * mode, 300s on a 10% tint in dark mode. Never rely on the tint alone — the
 * label text carries the meaning, the colour only reinforces it.
 */
const labelVariants = cva(
  "inline-flex h-5 w-fit shrink-0 select-none items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2 text-[11px] font-medium leading-none",
  {
    variants: {
      variant: {
        neutral: "border-border bg-muted text-foreground/80 dark:bg-muted/70",
        low: "border-border bg-transparent text-foreground/80",
        medium:
          "border-sky-600/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-300",
        high: "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300",
        urgent:
          "border-red-600/30 bg-red-500/10 text-red-700 dark:border-red-400/25 dark:bg-red-400/10 dark:text-red-300",
        info: "border-indigo-600/25 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-400/10 dark:text-indigo-300",
        success:
          "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300",
        warn: "border-amber-600/40 bg-transparent text-amber-700 dark:border-amber-400/30 dark:text-amber-300",
        danger:
          "border-red-600/40 bg-transparent text-red-700 dark:border-red-400/30 dark:text-red-300",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export const TriageLabels = ({
  name,
  className,
  variant,
  icon: Icon,
}: {
  name: string;
  className?: string;
  icon?: ComponentType<{ className?: string }>;
} & VariantProps<typeof labelVariants>) => (
  <span className={cn(labelVariants({ variant }), className)}>
    {Icon && <Icon className="size-3 shrink-0" />}
    <span className="mt-px">{name}</span>
  </span>
);
