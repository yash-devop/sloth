export type ParsedGmailEmailType = {
  id: string;
  threadId: string;
  historyId: string;
  messageIdHeader: string | null;
  from: string;
  to: string[];
  subject: string;
  body: string;
  html: string | null;
  snippet: string;
  receivedAt: Date;
  labels: string[];
};
