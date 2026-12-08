"use client";
import { SidebarTrigger, useSidebar } from "@repo/ui";
import { cn } from "@repo/ui/cn";
type AppSidebarTriggerPropsType = {
  when?: "expanded" | "collapsed";
};

export const AppSidebarTrigger = ({
  when = "expanded",
}: AppSidebarTriggerPropsType) => {
  const { open, openMobile } = useSidebar();

  const isHiddenOnMobile = when === "expanded" ? !openMobile : openMobile;
  const isHiddenOnDesktop = when === "expanded" ? !open : open;

  return (
    <div
      className={cn(
        "w-fit",
        isHiddenOnMobile && "max-md:hidden",
        isHiddenOnDesktop && "md:hidden",
      )}
    >
      <SidebarTrigger />
    </div>
  );
};
