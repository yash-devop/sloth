"use client";

import { InboxTriageContext } from "@/features/inbox/inbox-triage-provider";
import type { InboxTriageStoreType } from "@/features/inbox/inbox-triage.type";
import { useContext } from "react";

/** Reads the dummy local triage store mounted in the root layout. */
export const useInboxTriage = (): InboxTriageStoreType => {
  const store = useContext(InboxTriageContext);

  if (!store) {
    throw new Error("useInboxTriage must be used inside InboxTriageProvider");
  }

  return store;
};
