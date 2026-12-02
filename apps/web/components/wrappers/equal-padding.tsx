"use client";

import { useSidebar } from "@repo/ui";
import { cn } from "@repo/ui/cn";
import React from "react";

export const EqualPadding = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const { state } = useSidebar();

  return (
    <div
      className={cn(
        `p-3 py-2.5 md:px-6 md:py-3 w-full h-full`,
        state === "collapsed" && "md:pl-2",
        className,
      )}
    >
      {children}
    </div>
  );
};
