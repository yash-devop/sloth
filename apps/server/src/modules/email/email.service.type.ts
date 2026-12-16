import type { Prisma } from "@repo/db";

/** Analysis columns exposed by the feed list; kept in step with its `select`. */
export type EmailListAnalysisType = Pick<
  Prisma.EmailAnalysis,
  "category" | "preparedAction" | "summary" | "taskTitle" | "dueDate"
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
  requiresReply: number;
  tasks: number;
  noise: number;
};
