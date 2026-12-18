import { prisma } from "@repo/db";
import type { EmailListQueryType } from "@repo/schemas";

export const triageService = {
  getFeeds: async (
    userId: string,
    query: Pick<
      EmailListQueryType,
      "actionStatus" | "category" | "preparedAction"
    >,
  ) => {
    console.log("[QUERY]: ", query, userId);

    const data = await prisma.emailAnalysis.findMany({
      where: {
        actionStatus: query.actionStatus,
        ...(query.category && {
          category: query.category,
        }),
        email: { userId },
      },
      orderBy: {
        email: {
          receivedAt: "desc",
        },
      },
      include: {
        email: {
          select: {
            id: true,
            sender: true,
            subject: true,
            snippet: true,
            receivedAt: true,
            threadId: true,
          },
        },
      },
    });

    return data;
  },
};
