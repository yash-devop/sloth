"use client";

import { countOpenTasks } from "@/features/triage/lib/triage-tasks";
import {
  isPendingMail,
  toBatchLabelCandidates,
} from "@/features/triage/lib/triage-queue";
import { NAVBAR_ITEMS_DATA } from "@/features/navigation/lib/navbar-items";
import type { NavbarItemType } from "@/features/navigation/types/navbar.type";
import { useTriage } from "@/features/triage/hooks/use-triage";
import { useMemo } from "react";

/**
 * Badge semantics over the dummy store: Triage shows pending mail, Tasks shows
 * open tasks, Agent Log shows labels still waiting for a batch approve.
 */
export const useNavbarItems = (): NavbarItemType[] => {
  const { mails } = useTriage();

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
