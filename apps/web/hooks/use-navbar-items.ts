"use client";

import {
  countOpenTasks,
  isPendingMail,
  toBatchLabelCandidates,
} from "@/features/inbox/inbox-triage";
import { NAVBAR_ITEMS_DATA } from "@/features/navigation/navbar-items";
import type { NavbarItemType } from "@/features/navigation/navbar.type";
import { useInboxTriage } from "@/hooks/use-inbox-triage";
import { useMemo } from "react";

/**
 * Badge semantics over the dummy store: Triage shows pending mail, Tasks shows
 * open tasks, Agent Log shows labels still waiting for a batch approve.
 */
export const useNavbarItems = (): NavbarItemType[] => {
  const { mails } = useInboxTriage();

  return useMemo(() => {
    const pendingMails = mails.filter(isPendingMail);
    const counts: Record<string, number> = {
      "/inbox": pendingMails.length,
      "/inbox/tasks": countOpenTasks(pendingMails),
      "/inbox/agent-log": toBatchLabelCandidates(mails).length,
    };

    return NAVBAR_ITEMS_DATA.map((item) => ({
      ...item,
      count: counts[item.href] ?? item.count,
    }));
  }, [mails]);
};
