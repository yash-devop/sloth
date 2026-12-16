"use client";

import { countOpenTasks } from "@/features/triage/lib/triage-tasks";
import { isPendingMail } from "@/features/triage/lib/triage-feed";
import { NAVBAR_ITEMS_DATA } from "@/features/navigation/lib/navbar-items";
import type { NavbarItemType } from "@/features/navigation/types/navbar.type";
import { useTriage } from "@/features/triage/hooks/use-triage";
import { useMemo } from "react";

/**
 * Badge semantics over the dummy store: Triage shows pending mail, Tasks shows
 * open tasks, Agent Log shows recorded events.
 */
export const useNavbarItems = (): NavbarItemType[] => {
  const { mails, logEntries } = useTriage();

  return useMemo(() => {
    const pendingMails = mails.filter(isPendingMail);
    const counts: Record<string, number> = {
      "/inbox": pendingMails.length,
      "/inbox/tasks": countOpenTasks(pendingMails),
      "/inbox/agent-log": logEntries.length,
    };

    return NAVBAR_ITEMS_DATA.map((item) => ({
      ...item,
      count: counts[item.href] ?? item.count,
    }));
  }, [logEntries.length, mails]);
};
