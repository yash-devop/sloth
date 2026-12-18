import { AppError } from "@/errors/app-error";
import { prisma } from "@repo/db";
import type {
  ActionTaskQueryType,
  ActionTaskType,
  ActionTasksInputType,
} from "@repo/schemas";

const ACTION_TASK_SELECT = {
  id: true,
  title: true,
  dueDate: true,
  isCompleted: true,
  gmailThreadId: true,
  emailAnalysisId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const taskService = {
  addTasks: async (
    userId: string,
    { emailId }: ActionTaskQueryType,
    { tasks }: ActionTasksInputType,
  ): Promise<ActionTaskType[]> => {
    let gmailThreadId: string | null = null;
    let emailAnalysisId: string | null = null;

    if (emailId) {
      const email = await prisma.email.findFirst({
        where: { id: emailId, userId },
        select: {
          threadId: true,
          emailAnalysis: { select: { id: true } },
        },
      });

      if (!email) {
        throw new AppError("Email not found", 404, "NOT_FOUND");
      }

      gmailThreadId = email.threadId;
      emailAnalysisId = email.emailAnalysis?.id ?? null;
    }

    return prisma.$transaction(
      tasks.map(({ title, dueDate }) =>
        prisma.actionTask.create({
          data: {
            userId,
            title,
            dueDate: dueDate ?? null,
            gmailThreadId,
            emailAnalysisId,
          },
          select: ACTION_TASK_SELECT,
        }),
      ),
    );
  },

  getTasks: async (
    userId: string,
    { emailId }: ActionTaskQueryType,
  ): Promise<ActionTaskType[]> =>
    prisma.actionTask.findMany({
      where: {
        userId,
        ...(emailId ? { emailAnalysis: { emailId } } : {}),
      },
      select: ACTION_TASK_SELECT,
      orderBy: { createdAt: "desc" },
    }),
};
