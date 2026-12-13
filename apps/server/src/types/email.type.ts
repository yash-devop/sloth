import type { Prisma } from "@repo/db";

export type EmailMessageType = {
  id: string;
  threadId: string;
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

export type EmailListAnalysisType = Pick<
  Prisma.EmailAnalysis,
  "category" | "priority" | "requiresReply" | "summary" | "deadlines"
>;

export type EmailSummaryType = Pick<
  Prisma.Email,
  | "id"
  | "threadId"
  | "sender"
  | "subject"
  | "snippet"
  | "labels"
  | "status"
  | "receivedAt"
> & {
  emailAnalysis: EmailListAnalysisType | null;
};

export type EmailDetailType = Pick<
  Prisma.Email,
  | "id"
  | "threadId"
  | "sender"
  | "recipients"
  | "subject"
  | "body"
  | "html"
  | "snippet"
  | "labels"
  | "status"
  | "receivedAt"
> & {
  emailAnalysis: Prisma.EmailAnalysis | null;
};

export type InboxSummaryType = {
  new: number;
  important: number;
  requiresReply: number;
  withDeadlines: number;
};
