import z from "zod";
import { emailIdSchema } from "./email";

/**
 * Response contracts. The server derives these types for its handlers and the
 * client parses responses with the same schema, so dates arrive as ISO strings
 * and are coerced back to `Date` by the parser.
 */

/** A single action task row. */
export const actionTaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  dueDate: z.coerce.date().nullable(),
  isCompleted: z.boolean(),
  emailId: z.string().nullable(),
  emailAnalysisId: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type ActionTaskType = z.infer<typeof actionTaskSchema>;

/**
 * Request contracts. The tasks routes validate query, params and body with
 * these schemas and derive their handler types from them.
 */

export const createActionTaskInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  dueDate: z.coerce.date().nullable().optional(),
});

export type CreateActionTaskInputType = z.infer<
  typeof createActionTaskInputSchema
>;

export const createActionTasksInputSchema = z.object({
  tasks: z.array(createActionTaskInputSchema).min(1).max(100),
});

export type CreateActionTasksInputType = z.infer<
  typeof createActionTasksInputSchema
>;

/** Both creating and listing tasks are scoped to the email they belong to. */
export const createActionTaskQuerySchema = emailIdSchema;

export type CreateActionTaskQueryType = z.infer<
  typeof createActionTaskQuerySchema
>;

export const taskIdParamsSchema = z.object({
  taskId: z.string().min(1),
});

export type TaskIdParamsType = z.infer<typeof taskIdParamsSchema>;

export const updateActionTaskBodySchema = actionTaskSchema.pick({
  title: true,
  dueDate: true,
  isCompleted: true,
});

export type UpdateActionTaskBodyType = z.infer<
  typeof updateActionTaskBodySchema
>;
