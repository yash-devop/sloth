"use client";
import { AppSidebarTrigger } from "@/components/sidebar";
import { useSidebar } from "@repo/ui";
import { cn } from "@repo/ui/cn";
import React from "react";

export default function PageWrapper({
  title,
  actions,
  children,
  className,
}: {
  title: string;
  actions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  const { state } = useSidebar();
  return (
    <div
      className={cn(
        `w-full flex flex-col items-start gap-3 p-3 py-2.5 md:px-6 md:py-3`,
        className,
        state === "collapsed" && "md:pl-2",
      )}
    >
      <div className="flex w-full flex-col gap-3 md:flex-row md:items-center">
        <div className="flex items-center gap-2 h-full shrink-0">
          <AppSidebarTrigger when="collapsed" />
          <h1 className="font-medium text-foreground text-sm md:text-base leading-8">
            {title}
          </h1>
        </div>
        {actions ? <div className="min-w-0 flex-1">{actions}</div> : null}
      </div>
      {children}
    </div>
  );
}
