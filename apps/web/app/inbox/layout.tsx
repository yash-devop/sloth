import { SidebarProvider } from "@repo/ui/sidebar";
import React from "react";

export default function InboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider className="h-full min-h-0">
      <div className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden">
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </SidebarProvider>
  );
}
