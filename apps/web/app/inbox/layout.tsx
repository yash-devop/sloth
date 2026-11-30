import { AppSidebar, AppSidebarTrigger } from "@/components/sidebar";
import { SidebarProvider } from "@repo/ui/sidebar";
import React from "react";

export default function InboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="w-full">
        <main>{children}</main>
      </div>
    </SidebarProvider>
  );
}
