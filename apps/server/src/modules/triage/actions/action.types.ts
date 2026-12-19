import type { Prisma } from "@repo/db";
import type { ApproveTriageBodyType, EmailActionStatusType } from "@repo/schemas";

export type ActionContextType = {
  userId: string;
  analysis: Prisma.EmailAnalysis;
  email: Prisma.Email;
  body: ApproveTriageBodyType;
};

export type ActionResultType = {
  analysisId: string;
  actionStatus: Extract<EmailActionStatusType, "APPROVED">;
  preparedAction: Prisma.EmailAnalysis["preparedAction"];
  actedAt: Date;
};

export type ActionHandlerType = (
  ctx: ActionContextType,
) => Promise<ActionResultType>;
