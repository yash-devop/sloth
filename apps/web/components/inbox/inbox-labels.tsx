import { cn } from "@repo/ui/cn";
import { cva, VariantProps } from "@repo/ui/cva";
import type { ComponentType } from "react";

const labelVariants = cva(
  "flex items-center w-fit justify-center rounded-full h-5.5 has-[svg]:gap-1  cursor-default select-none",
  {
    variants: {
      variant: {
        neutral: "bg-neutral-800/80 shadow-[inset_0px_0px_1px_1px_#ffffff34]",
        low: "bg-muted dark:bg-transparent text-muted-foreground border",
        medium:
          "bg-sky-600/15 dark:bg-sky-600/10 text-sky-600 border border-blue-900/15",
        high: "bg-amber-600/20 dark:bg-amber-600/5 text-amber-600 border border-amber-900/15",
        urgent:
          "bg-red-600/15 dark:bg-red-600/5 text-red-600 border border-red-600/15",
        error:
          "bg-red-600/15 dark:bg-red-800/5 text-red-600 border border-red-900/15",
        warn: "bg-amber-600/20 dark:bg-amber-600/5 text-amber-600 border border-amber-900/15",
        success: "bg-green-800/15 text-green-600 border border-green-900/15",
        info: "bg-purple-800/15 dark:bg-purple-800/10 text-purple-700/90 border border-purple-900/15",
      },
      size: {
        sm: "px-1.5 text-[11px]",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "sm",
    },
  },
);

export const InboxLabels = ({
  name,
  className,
  variant,
  size,
  icon: Icon,
}: {
  name: string;
  className?: string;
  icon?: ComponentType<{ className?: string }>;
} & VariantProps<typeof labelVariants>) => (
  <div className={cn(labelVariants({ size, variant, className }))}>
    {Icon && <Icon className="size-3.5" />}
    <h2 className="mt-px">{name}</h2>
  </div>
);
