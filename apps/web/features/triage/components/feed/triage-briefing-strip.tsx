import { cn } from "@repo/ui/cn";

export const TriageBriefingStrip = ({
  requiresReply,
  readyToArchive,
  className,
}: {
  requiresReply: number;
  readyToArchive: number;
  className?: string;
}) => (
  <div
    className={cn(
      "flex w-full items-center gap-2.5 border-b px-3 py-2 md:px-6",
      className,
    )}
  >
    <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
    <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
      <span className="hidden font-medium text-foreground sm:inline">
        Agent brief
      </span>
      <span aria-hidden className="hidden px-1.5 text-border sm:inline">
        ·
      </span>
      <span className="font-medium text-foreground">{requiresReply}</span> to
      reply
      <span aria-hidden className="px-1.5 text-border">
        ·
      </span>
      <span className="font-medium text-foreground">{readyToArchive}</span>{" "}
      ready to archive
    </p>
  </div>
);
