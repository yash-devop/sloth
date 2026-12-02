"use client";
import { AppSidebarTrigger } from "@/components/sidebar";
import { useSidebar } from "@repo/ui";
import { cn } from "@repo/ui/cn";
import React from "react";
import { EqualPadding } from "./equal-padding";

export default function PageWrapper({
  title,
  actions,
  children,
  className,
  extras,
  toolbar,
  sticky = false,
}: {
  title: string;
  actions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  extras?: React.ReactNode;
  toolbar?: React.ReactNode;
  sticky?: boolean;
}) {
  const { state } = useSidebar();
  return (
    <div className={cn(`w-full flex flex-col items-start  `, className)}>
      <div
        className={cn("w-full", sticky && "sticky top-0 z-30 bg-background")}
      >
        <EqualPadding className="">
          <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex items-center gap-2 h-full shrink-0">
              <AppSidebarTrigger when="collapsed" />
              <h1 className="font-medium text-foreground text-sm md:text-base leading-8">
                {title}
              </h1>
              {extras && extras}
            </div>
            {actions ? <div className="min-w-0 flex-1">{actions}</div> : null}
          </div>
        </EqualPadding>
        {toolbar}
      </div>
      {children}
    </div>
  );
}
