import type { InboxToastMessageType } from "@/components/inbox/inbox-toast";
import { INBOX_MAILS_DATA } from "@/features/inbox/inbox.mocks";
import type { InboxMailType } from "@/features/inbox/inbox.type";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export const useInboxTriage = () => {
  const [mails, setMails] = useState<InboxMailType[]>(INBOX_MAILS_DATA);
  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState<InboxToastMessageType | null>(null);
  const toastIdRef = useRef(0);

  const selectedMail = useMemo(
    () => mails.find((mail) => mail.id === selectedMailId) ?? null,
    [mails, selectedMailId],
  );

  useEffect(() => {
    if (!toast) return;

    const timeoutId = window.setTimeout(() => setToast(null), 2600);

    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  const showToast = useCallback((message: string) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, message });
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

      const message =
        draft !== undefined
          ? "Draft saved to Gmail"
          : mail?.proposedLabel
            ? "Label applied"
            : "Marked as reviewed";

      showToast(message);
    },
    [mails, showToast],
  );

  const rejectMail = useCallback(
    (mailId: string) => {
      setMails((current) =>
        current.map((item) =>
          item.id === mailId ? { ...item, actionStatus: "rejected" } : item,
        ),
      );

      showToast("Rejected — removed from the queue");
    },
    [showToast],
  );

  const toggleActionItem = useCallback(
    (mailId: string, actionItemId: string) => {
      setMails((current) =>
        current.map((mail) =>
          mail.id === mailId
            ? {
                ...mail,
                actionItems: mail.actionItems.map((item) =>
                  item.id === actionItemId
                    ? { ...item, isCompleted: !item.isCompleted }
                    : item,
                ),
              }
            : mail,
        ),
      );
    },
    [],
  );

  return {
    mails,
    selectedMail,
    isDrawerOpen,
    toast,
    openMail,
    closeDrawer,
    approveMail,
    rejectMail,
    toggleActionItem,
  };
};
