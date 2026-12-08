import type { Prisma } from "@repo/db";

export type TEmailMessageType = {
  id: string;
  threadId: string;
  from: string;
  to: string[];
  subject: string;
  body: string;
  html: string | null;
  snippet: string;
  receivedAt: Date;
  labels: string[];
};

export type TEmailListAnalysisType = {
  category: string;
  priority: string;
  requiresReply: boolean;
  summary: string;
  deadlines: string[];
};

export type TEmailSummaryType = {
  id: string;
  threadId: string | null;
  sender: string;
  subject: string;
  snippet: string | null;
  labels: string[];
  status: Prisma.Email["status"];
  receivedAt: Date;
  emailAnalysis: TEmailListAnalysisType | null;
};

export type TEmailAnalysisType = {
  category: string;
  priority: string;
  requiresReply: boolean;
  intent: string;
  summary: string;
  actionItems: string[];
  deadlines: string[];
  suggestedTone: string;
  replyDraft: string | null;
};

export type TInboxSummaryType = {
  new: number;
  important: number;
  needsReply: number;
  withDeadlines: number;
};

export type TEmailDetailType = Omit<TEmailSummaryType, "emailAnalysis"> & {
  recipients: string[];
  body: string;
  html: string | null;
  emailAnalysis: TEmailAnalysisType | null;
};
