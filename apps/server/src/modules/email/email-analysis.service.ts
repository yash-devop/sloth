import { prisma } from "@repo/db";
import type { EmailAnalyzeType } from "@repo/schemas";
import { enqueueTriageJobs } from "@repo/queue/triage-queue";

/** Emails queued per analysis batch. */
export const ANALYZE_BATCH_SIZE = 100;

export const emailAnalysisService = {
  enqueuePending: async (
    userId: string,
    { gmailAccountId, limit }: EmailAnalyzeType,
  ): Promise<{ queued: number }> => {
    const pending = await prisma.email.findMany({
      where: {
        userId,
        status: "PENDING",
        ...(gmailAccountId ? { gmailAccountId } : {}),
      },
      orderBy: { receivedAt: "desc" },
      take: limit,
      select: {
        id: true,
        gmailAccountId: true,
      },
    });

    const queued = await enqueueTriageJobs(
      pending.map((email) => ({
        emailId: email.id,
        userId,
        gmailAccountId: email.gmailAccountId,
      })),
    );

    return { queued };
  },
};
