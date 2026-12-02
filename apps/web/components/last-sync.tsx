import { Button } from "@repo/ui";
import { cn } from "@repo/ui/cn";
import { IconReload } from "@tabler/icons-react";

export const LastSyncSection = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-1 text-[11px] text-secondary-foreground dark:text-neutral-500",
        className,
      )}
    >
      <p>Last sync at 9:49pm</p>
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
