import { Button } from "@repo/ui";
import { cn } from "@repo/ui/cn";
import { IconReload } from "@tabler/icons-react";

const formatter = Intl.NumberFormat("en-IN");

export const TotalEmails = ({ className }: { className?: string }) => {
  const totalEmails = 4922;
  return (
    <div
      className={cn(
        "text-[11px] text-secondary-foreground dark:text-neutral-400 flex items-end gap-1",
        className,
      )}
    >
      <span className="font-inter-mono text-sm text-foreground">
        {formatter.format(totalEmails)}
      </span>
      <span className="font-inter text-xs text-secondary-foreground/80">
        emails
      </span>
    </div>
  );
};

export const SyncIconButton = ({ className }: { className?: string }) => {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Sync mails"
      className={cn("cursor-pointer text-muted-foreground", className)}
    >
      <IconReload className="size-3.5" />
    </Button>
  );
};

export const LastSyncSection = ({ className }: { className?: string }) => {
  const time = "9:32pm";
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-0.5 text-[11px] text-secondary-foreground dark:text-neutral-400",
        className,
      )}
    >
      {time && (
        <div className="flex items-center gap-1">
          <p className="flex items-center gap-1.5">
            <span className="font-inter-mono">Last sync at</span>
            <span className="font-inter-mono">{time}</span>
          </p>
        </div>
      )}
      <SyncIconButton />
    </div>
  );
};

export const SyncButton = () => {
  return (
    <Button variant={"default"} className="cursor-pointer shrink-0">
      <IconReload />
      Sync mails
    </Button>
  );
};
