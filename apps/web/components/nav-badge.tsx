import { cn } from "@repo/ui/cn";

/** Small live counter shared by the top navbar and the mobile tab bar. */
export const NavBadge = ({
  count,
  isActive = false,
  className,
}: {
  count: number;
  isActive?: boolean;
  className?: string;
}) => {
  if (count <= 0) return null;

  return (
    <span
      aria-label={`${count} pending`}
      className={cn(
        "inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-medium tabular-nums leading-none",
        isActive
          ? "bg-foreground/10 text-foreground"
          : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {count}
    </span>
  );
};
