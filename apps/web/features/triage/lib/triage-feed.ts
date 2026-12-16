import type {
  TriageLogEntryType,
  TriageLogStatusType,
  TriageMailType,
} from "@/features/triage/types/triage.type";

export const isPendingMail = (mail: TriageMailType) =>
  mail.actionStatus === "pending";

/**
 * Picks the next item in the feed after the current mail. Falls back to the
 * first remaining pending mail so resolving the last row still advances.
 */
export const findNextPendingMailId = (
  mails: TriageMailType[],
  currentMailId: string,
): string | null => {
  const currentIndex = mails.findIndex((mail) => mail.id === currentMailId);

  if (currentIndex === -1) {
    return mails.find(isPendingMail)?.id ?? null;
  }

  const nextMail = mails.slice(currentIndex + 1).find(isPendingMail);

  return (
    nextMail?.id ??
    mails.find((mail) => mail.id !== currentMailId && isPendingMail(mail))
      ?.id ??
    null
  );
};

/** What the agent did to a mail, in the same words across toast and log. */
export const toActionLabel = (mail: TriageMailType, draft?: string) => {
  if (draft !== undefined) return "Draft approved";

  if (mail.category === "ACTION_TASK") return "Task added";
  if (mail.category === "FYI" || mail.category === "NOISE") return "Archived";

  return "Marked as reviewed";
};

export const toTriageLogEntry = (
  mail: TriageMailType,
  status: TriageLogStatusType,
  logId: string,
  draft?: string,
): TriageLogEntryType => ({
  id: logId,
  sender: mail.sender,
  subject: mail.subject,
  actionLabel:
    status === "rejected" ? "Rejected by user" : toActionLabel(mail, draft),
  status,
  timestamp: new Date().toISOString(),
});
