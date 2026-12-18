import { AppError } from "@/errors/app-error";
import { prisma } from "@repo/db";
import type {
  ActionTaskType,
  CreateActionTaskQueryType,
  CreateActionTasksInputType,
  TaskIdParamsType,
  UpdateActionTaskBodyType,
} from "@repo/schemas";

const ACTION_TASK_SELECT = {
  id: true,
  title: true,
  dueDate: true,
  isCompleted: true,
  emailId: true,
  emailAnalysisId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const taskService = {
  addTasks: async (
    userId: string,
    { emailId }: CreateActionTaskQueryType,
    { tasks }: CreateActionTasksInputType,
  ): Promise<ActionTaskType[]> => {
    const email = await prisma.email.findFirst({
      where: { id: emailId, userId },
      select: {
        emailAnalysis: { select: { id: true } },
      },
    });

    if (!email) {
      throw new AppError("Email not found", 404, "NOT_FOUND");
    }

    const emailAnalysisId = email.emailAnalysis?.id ?? null;

    return prisma.$transaction(
      tasks.map(({ title, dueDate }) =>
        prisma.actionTask.create({
          data: {
            userId,
            title,
            dueDate: dueDate ?? null,
            emailId,
            emailAnalysisId,
          },
          select: ACTION_TASK_SELECT,
        }),
      ),
    );
  },

  getTasks: async (
    userId: string,
    { emailId }: CreateActionTaskQueryType,
  ): Promise<ActionTaskType[]> =>
    prisma.actionTask.findMany({
      where: { userId, emailId },
      select: ACTION_TASK_SELECT,
      orderBy: { createdAt: "desc" },
    }),

  updateTask: async (
    userId: string,
    { taskId }: TaskIdParamsType,
    { isCompleted, dueDate, title }: UpdateActionTaskBodyType,
  ): Promise<ActionTaskType> => {
    const task = await prisma.actionTask.findFirst({
      where: { id: taskId, userId },
      select: { id: true },
    });

    if (!task) {
      throw new AppError("Task not found", 404, "NOT_FOUND");
    }

    return prisma.actionTask.update({
      where: { id: task.id },
      data: { isCompleted, title, dueDate },
      select: ACTION_TASK_SELECT,
    });
  },
};
