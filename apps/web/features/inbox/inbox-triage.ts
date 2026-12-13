import type { InboxMailType } from "./inbox.type";

export const isPendingMail = (mail: InboxMailType) =>
  mail.actionStatus === "pending";

/**
 * Picks the next item in the queue after the current mail. Falls back to the
 * first remaining pending mail so resolving the last row still advances.
 */
export const findNextPendingMailId = (
  mails: InboxMailType[],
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
