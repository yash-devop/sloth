import { AppError } from "@/errors/app-error";
import { prisma } from "@repo/db";
import type { ApproveTriageBodyType, EmailListQueryType } from "@repo/schemas";
import type { ActionResultType } from "./actions/action.types";
import { ACTION_TOOLS } from "./actions/approve";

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
  approve: async (
    userId: string,
    triageId: string,
    body: ApproveTriageBodyType,
  ): Promise<ActionResultType> => {
    const triageRecord = await prisma.emailAnalysis.findFirst({
      where: {
        id: triageId,
        email: {
          userId,
        },
      },
      include: {
        email: true,
      },
    });

    if (!triageRecord) {
      throw new AppError("Email triage not found.", 404, "NOT_FOUND");
    }

    if (triageRecord.actionStatus !== "PENDING") {
      throw new AppError("Triage item already resolved.", 409, "CONFLICT");
    }

    const handler = ACTION_TOOLS[triageRecord.preparedAction];

    if (!handler) {
      throw new AppError(
        "Unsupported action handler , please check preparedAction !",
        400,
        "BAD_REQUEST",
      );
    }

    // Claim the item atomically before the Gmail side effect so a concurrent
    // or duplicate approval cannot run the handler (and send the reply) twice.
    const claimed = await prisma.emailAnalysis.updateMany({
      where: {
        id: triageRecord.id,
        actionStatus: "PENDING",
      },
      data: {
        actionStatus: "APPROVED",
      },
    });

    if (claimed.count === 0) {
      throw new AppError("Triage item already resolved.", 409, "CONFLICT");
    }

    try {
      return await handler({
        userId,
        analysis: triageRecord,
        email: triageRecord.email,
        body,
      });
    } catch (error) {
      // The side effect failed; release the claim so the item can be retried.
      await prisma.emailAnalysis
        .updateMany({
          where: {
            id: triageRecord.id,
            actionStatus: "APPROVED",
          },
          data: {
            actionStatus: "PENDING",
          },
        })
        .catch((revertError: unknown) => {
          console.error("Failed to release triage claim", revertError);
        });

      throw error;
    }
  },
  dismiss: async (userId: string, triageId: string) => {
    const triageRecord = await prisma.emailAnalysis.findFirst({
      where: {
        id: triageId,
        email: {
          userId,
        },
      },
      select: {
        id: true,
        actionStatus: true,
      },
    });

    if (!triageRecord) {
      throw new AppError("Email triage not found.", 404, "NOT_FOUND");
    }

    if (triageRecord.actionStatus !== "PENDING") {
      throw new AppError("Triage item already resolved.", 409, "CONFLICT");
    }

    return prisma.emailAnalysis.update({
      where: { id: triageRecord.id },
      data: { actionStatus: "DISMISSED" },
      select: { id: true, actionStatus: true },
    });
  },
};
