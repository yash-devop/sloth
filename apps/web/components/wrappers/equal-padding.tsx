"use client";

import { cn } from "@repo/ui/cn";
import React from "react";

export const EqualPadding = ({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) => {
  return (
    <div
      className={cn(`p-3 py-2.5 md:px-6 md:py-3 w-full h-full`, className)}
      {...props}
    >
      {children}
    </div>
  );
};
