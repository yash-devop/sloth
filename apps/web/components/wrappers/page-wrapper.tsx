"use client";
import { AppSidebarTrigger } from "@/components/sidebar";
import { useSidebar } from "@repo/ui";
import { cn } from "@repo/ui/cn";
import React from "react";

export default function PageWrapper({
  title,
  children,
  className,
}: {
  title: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const { state } = useSidebar();
  return (
    <div
      className={cn(
        `w-full flex flex-col md:flex-row items-start md:items-center gap-3 p-1 md:px-6 md:py-3`,
        className,
        state === "collapsed" && "md:pl-2",
      )}
    >
      <div className="flex items-center gap-2 md:contents">
        <div className="size-7 shrink-0">
          <AppSidebarTrigger when="collapsed" />
        </div>
        <h1 className="font-medium text-foreground text-sm md:text-base">
          {title}
        </h1>
      </div>
      {children}
    </div>
  );
}
