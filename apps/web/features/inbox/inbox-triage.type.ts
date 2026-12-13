import type { InboxLogEntryType, InboxMailType } from "./inbox.type";

export type InboxTriageStoreType = {
  mails: InboxMailType[];
  selectedMail: InboxMailType | null;
  isDrawerOpen: boolean;
  logEntries: InboxLogEntryType[];
  openMail: (mailId: string) => void;
  closeDrawer: () => void;
  approveMail: (mailId: string, draft?: string) => void;
  rejectMail: (mailId: string) => void;
  batchApproveMails: (mailIds: string[]) => void;
  toggleTask: (mailId: string, actionItemId: string | null) => void;
};
