import z from "zod";

const actionTaskInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  dueDate: z.coerce.date().nullable().optional(),
});

export const actionTasksInputSchema = z.object({
  tasks: z.array(actionTaskInputSchema).min(1).max(100),
});

export type ActionTasksInputType = z.infer<typeof actionTasksInputSchema>;

export const actionTaskQuerySchema = z.object({
  emailId: z.string().min(1).optional(),
});

export type ActionTaskQueryType = z.infer<typeof actionTaskQuerySchema>;

export const actionTaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  dueDate: z.coerce.date().nullable(),
  isCompleted: z.boolean(),
  gmailThreadId: z.string().nullable(),
  emailAnalysisId: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type ActionTaskType = z.infer<typeof actionTaskSchema>;
