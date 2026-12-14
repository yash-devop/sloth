import type {
  TriageLogEntryType,
  TriageLogStatusType,
  TriageMailType,
} from "@/features/triage/types/triage.type";

export const isPendingMail = (mail: TriageMailType) =>
  mail.actionStatus === "pending";

/**
 * Picks the next item in the queue after the current mail. Falls back to the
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

/** Low-risk filing: a label Sloth proposed, still waiting for a human. */
export const isBatchLabelCandidate = (mail: TriageMailType) =>
  isPendingMail(mail) && Boolean(mail.proposedLabel);

export const toBatchLabelCandidates = (mails: TriageMailType[]) =>
  mails.filter(isBatchLabelCandidate);

/** What the agent did to a mail, in the same words across toast and log. */
export const toActionLabel = (mail: TriageMailType, draft?: string) => {
  if (draft !== undefined) return "Draft saved to Gmail";

  return mail.proposedLabel
    ? `Label: ${mail.proposedLabel}`
    : "Marked as reviewed";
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
  actionLabel: toActionLabel(mail, draft),
  status,
  timestamp: new Date().toISOString(),
});
