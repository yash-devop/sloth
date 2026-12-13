"use client";

import {
  INBOX_AGENT_LOG_DATA,
  INBOX_MAILS_DATA,
} from "@/features/inbox/inbox.mocks";
import { toInboxLogEntry } from "@/features/inbox/inbox-triage";
import type { InboxTriageStoreType } from "@/features/inbox/inbox-triage.type";
import type {
  InboxLogEntryType,
  InboxMailType,
} from "@/features/inbox/inbox.type";
import { toast } from "@/components/toast";
import {
  createContext,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * Dummy local store shared by the Triage feed, Tasks view, Agent Log view and
 * the nav badges. Nothing here talks to the server yet — swapping this provider
 * for the query layer is the only change the views should need.
 */
export const InboxTriageContext = createContext<InboxTriageStoreType | null>(
  null,
);

export const InboxTriageProvider = ({ children }: { children: ReactNode }) => {
  const [mails, setMails] = useState<InboxMailType[]>(INBOX_MAILS_DATA);
  const [logEntries, setLogEntries] =
    useState<InboxLogEntryType[]>(INBOX_AGENT_LOG_DATA);
  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const logIdRef = useRef(INBOX_AGENT_LOG_DATA.length);

  const selectedMail = useMemo(
    () => mails.find((mail) => mail.id === selectedMailId) ?? null,
    [mails, selectedMailId],
  );

  const appendLogEntries = useCallback((entries: InboxLogEntryType[]) => {
    setLogEntries((current) => [...entries, ...current]);
  }, []);

  const nextLogId = useCallback(() => {
    logIdRef.current += 1;
    return `log-live-${logIdRef.current}`;
  }, []);

  const openMail = useCallback((mailId: string) => {
    setSelectedMailId(mailId);
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const approveMail = useCallback(
    (mailId: string, draft?: string) => {
      const mail = mails.find((item) => item.id === mailId);

      if (!mail) return;

      setMails((current) =>
        current.map((item) =>
          item.id === mailId
            ? {
                ...item,
                actionStatus: "approved",
                draft: draft ?? item.draft,
              }
            : item,
        ),
      );

      if (mail.actionStatus === "pending") {
        appendLogEntries([
          toInboxLogEntry(mail, "approved", nextLogId(), draft),
        ]);
      }

      toast({
        title:
          draft !== undefined
            ? "Draft saved to Gmail"
            : mail.proposedLabel
              ? "Label applied"
              : "Marked as reviewed",
        type: "success",
      });
    },
    [appendLogEntries, mails, nextLogId],
  );

  const rejectMail = useCallback(
    (mailId: string) => {
      const mail = mails.find((item) => item.id === mailId);

      if (!mail) return;

      setMails((current) =>
        current.map((item) =>
          item.id === mailId ? { ...item, actionStatus: "rejected" } : item,
        ),
      );

      if (mail.actionStatus === "pending") {
        appendLogEntries([toInboxLogEntry(mail, "rejected", nextLogId())]);
      }

      toast({ title: "Rejected — removed from the queue", type: "info" });
    },
    [appendLogEntries, mails, nextLogId],
  );

  const batchApproveMails = useCallback(
    (mailIds: string[]) => {
      const approvedMails = mails.filter(
        (mail) => mailIds.includes(mail.id) && mail.actionStatus === "pending",
      );

      if (approvedMails.length === 0) return;

      setMails((current) =>
        current.map((item) =>
          mailIds.includes(item.id)
            ? { ...item, actionStatus: "approved" }
            : item,
        ),
      );

      appendLogEntries(
        approvedMails.map((mail) =>
          toInboxLogEntry(mail, "approved", nextLogId()),
        ),
      );

      toast({
        title:
          approvedMails.length === 1
            ? "1 label applied"
            : `${approvedMails.length} labels applied`,
        type: "success",
      });
    },
    [appendLogEntries, mails, nextLogId],
  );

  const toggleTask = useCallback(
    (mailId: string, actionItemId: string | null) => {
      setMails((current) =>
        current.map((mail) => {
          if (mail.id !== mailId) return mail;

          if (actionItemId === null) {
            return {
              ...mail,
              isDeadlineTaskCompleted: !mail.isDeadlineTaskCompleted,
            };
          }

          return {
            ...mail,
            actionItems: mail.actionItems.map((actionItem) =>
              actionItem.id === actionItemId
                ? { ...actionItem, isCompleted: !actionItem.isCompleted }
                : actionItem,
            ),
          };
        }),
      );
    },
    [],
  );

  const store: InboxTriageStoreType = {
    mails,
    selectedMail,
    isDrawerOpen,
    logEntries,
    openMail,
    closeDrawer,
    approveMail,
    rejectMail,
    batchApproveMails,
    toggleTask,
  };

  return (
    <InboxTriageContext.Provider value={store}>
      {children}
    </InboxTriageContext.Provider>
  );
};
