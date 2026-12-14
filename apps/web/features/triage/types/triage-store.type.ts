import type { TriageLogEntryType, TriageMailType } from "./triage.type";

export type TriageStoreType = {
  mails: TriageMailType[];
  selectedMail: TriageMailType | null;
  isDrawerOpen: boolean;
  logEntries: TriageLogEntryType[];
  openMail: (mailId: string) => void;
  closeDrawer: () => void;
  approveMail: (mailId: string, draft?: string) => void;
  rejectMail: (mailId: string) => void;
  batchApproveMails: (mailIds: string[]) => void;
  toggleTask: (mailId: string, actionItemId: string | null) => void;
};
