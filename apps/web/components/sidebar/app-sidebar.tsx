"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@repo/ui/sidebar";
import { cn } from "@repo/ui/cn";
import { Button } from "@repo/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChevronLeft } from "@tabler/icons-react";
import { NAVBAR_ITEMS_DATA } from "@/features/navigation/navbar-items";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppSidebarHeader } from "./app-sidebar-header";

const isActivePath = (pathname: string, href: string) =>
  href === "/inbox" ? pathname === href : pathname.startsWith(href);

export const AppSidebar = () => {
  const pathname = usePathname();

  const { setOpen, setOpenMobile } = useSidebar();

  return (
    <Sidebar variant="sidebar" className="duration-[0.175s] ease-out">
      <AppSidebarHeader />
      <SidebarContent className="mt-1.5 px-0 mx-0 gap-1">
        <SidebarGroup className="gap-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {NAVBAR_ITEMS_DATA.map((item) => {
                const isActive = isActivePath(pathname, item.href);

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                      className={cn(
                        "text-[13px] select-none",
                        isActive
                          ? "text-sidebar-accent-foreground"
                          : "text-muted-foreground",
                      )}
                      onClick={() => setOpenMobile(false)}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                      {item.count !== undefined && (
                        <span className="ms-auto text-[11px] tabular-nums text-muted-foreground">
                          {item.count}
                        </span>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t flex flex-row items-center justify-between">
        <Button
          variant={"ghost"}
          className={
            "w-fit text-secondary-foreground cursor-pointer has-[svg]:gap-1 text-[13px] pl-1"
          }
        >
          <IconChevronLeft className="mt-px" />
          <span>Sign out</span>
        </Button>
        <ThemeToggle />
      </SidebarFooter>
    </Sidebar>
  );
};
