"use client";

import { EqualPadding } from "@/components/wrappers/equal-padding";
import { Button } from "@repo/ui/button";
import { IconArchive } from "@tabler/icons-react";

/** PRD US-5: clear every pending NOISE item in the Noise tab in one approval. */
export const NoiseArchiveBar = ({
  count,
  onArchiveAll,
}: {
  count: number;
  onArchiveAll: () => void;
}) => (
  <EqualPadding className="flex w-full flex-wrap items-center justify-between gap-2 border-b bg-muted/30 py-2">
    <p className="text-xs text-muted-foreground">
      <span className="font-medium text-foreground">{count}</span>{" "}
      {count === 1 ? "email" : "emails"} of noise ready to clear. Nothing is
      archived until you approve.
    </p>
    <Button
      variant="outline"
      size="xs"
      onClick={onArchiveAll}
      className="cursor-pointer"
    >
      <IconArchive />
      Archive All
    </Button>
  </EqualPadding>
);
