"use client";

import { TriageContext } from "@/features/triage/providers/triage-provider";
import type { TriageStoreType } from "@/features/triage/types/triage-store.type";
import { useContext } from "react";

/** Reads the dummy local triage store mounted in the root layout. */
export const useTriage = (): TriageStoreType => {
  const store = useContext(TriageContext);

  if (!store) {
    throw new Error("useTriage must be used inside TriageProvider");
  }

  return store;
};
