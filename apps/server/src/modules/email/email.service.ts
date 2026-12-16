import { prisma } from "@repo/db";
import type {
  EmailInboxSummaryQueryType,
  EmailListQueryType,
  EmailSyncType,
} from "@repo/schemas";
import { AppError } from "@/middlewares/error.middleware";
import type {
  EmailDetailType,
  EmailSummaryType,
  InboxSummaryType,
} from "./email.service.type";
import { emailSyncService } from "./email-sync.service";

export const emailService = {
  list: async (
    userId: string,
    { gmailAccountId, limit, category, q, status }: EmailListQueryType,
  ): Promise<EmailSummaryType[]> => {
    const analysisWhere = {
      ...(category ? { category } : {}),
    };

    const where = {
      userId,
      ...(gmailAccountId ? { gmailAccountId } : {}),
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { subject: { contains: q, mode: "insensitive" as const } },
              { sender: { contains: q, mode: "insensitive" as const } },
              { snippet: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
      ...(Object.keys(analysisWhere).length > 0
        ? { emailAnalysis: { is: analysisWhere } }
        : {}),
    };

    const emails = await prisma.email.findMany({
      where,
      orderBy: { receivedAt: "desc" },
      take: limit,
      select: {
        id: true,
        sender: true,
        snippet: true,
        threadId: true,
        subject: true,
        labels: true,
        status: true,
        receivedAt: true,
        emailAnalysis: {
          select: {
            category: true,
            preparedAction: true,
            summary: true,
            taskTitle: true,
            dueDate: true,
          },
        },
      },
    });

    return emails;
  },

  getEmail: async (userId: string, id: string): Promise<EmailDetailType> => {
    const email = await prisma.email.findFirst({
      where: { id, userId },
      select: {
        id: true,
        threadId: true,
        sender: true,
        recipients: true,
        subject: true,
        body: true,
        html: true,
        snippet: true,
        labels: true,
        status: true,
        receivedAt: true,
        emailAnalysis: true,
      },
    });

    if (!email) {
      throw new AppError("Email not found", 404, "NOT_FOUND");
    }

    return email;
  },

  sync: async (userId: string, input: EmailSyncType) => {
    return emailSyncService.syncNow(userId, input);
  },

  summary: async (
    userId: string,
    { gmailAccountId }: EmailInboxSummaryQueryType,
  ): Promise<InboxSummaryType> => {
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const countByCategory = (category: "REQUIRES_REPLY" | "ACTION_TASK" | "NOISE") =>
      prisma.email.count({
        where: {
          userId,
          gmailAccountId,
          emailAnalysis: { is: { category } },
        },
      });

    const [newCount, requiresReplyCount, taskCount, noiseCount] =
      await Promise.all([
        prisma.email.count({
          where: {
            userId,
            gmailAccountId,
            receivedAt: {
              gte: last24Hours,
            },
          },
        }),
        countByCategory("REQUIRES_REPLY"),
        countByCategory("ACTION_TASK"),
        countByCategory("NOISE"),
      ]);

    return {
      new: newCount,
      requiresReply: requiresReplyCount,
      tasks: taskCount,
      noise: noiseCount,
    };
  },
};
