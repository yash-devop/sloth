"use client";
import { SidebarTrigger, useSidebar } from "@repo/ui";
import { cn } from "@repo/ui/cn";
type AppSidebarTriggerProps = {
  when?: "expanded" | "collapsed";
};

export const AppSidebarTrigger = ({
  when = "expanded",
}: AppSidebarTriggerProps) => {
  const { open, openMobile } = useSidebar();

  const hideOnMobile = when === "expanded" ? !openMobile : openMobile;
  const hideOnDesktop = when === "expanded" ? !open : open;

  return (
    <div
      className={cn(
        "w-fit",
        hideOnMobile && "max-md:hidden",
        hideOnDesktop && "md:hidden",
      )}
    >
      <SidebarTrigger />
    </div>
  );
};
