import z from "zod";
import {
  emailActionStatusSchema,
  emailPreparedActionSchema,
  emailStatusSchema,
  emailTriageCategorySchema,
} from "./common";

export const emailIdSchema = z.object({
  id: z.string().min(1),
});

export type EmailIdType = z.infer<typeof emailIdSchema>;

export const emailInputSchema = z.object({
  sender: z.email("Invalid email"),
  subject: z.string("Invalid subject").min(1).max(100),
  body: z.string().max(20_000),
  receivedAt: z.coerce.date("Invalid date"),
});

export type EmailInputType = z.infer<typeof emailInputSchema>;

export const emailListQuerySchema = z.object({
  gmailAccountId: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  q: z.string().trim().min(1).max(200).optional(),
  category: emailTriageCategorySchema.optional(),
  preparedAction: emailPreparedActionSchema.optional(),
  actionStatus: emailActionStatusSchema.optional(),
  status: emailStatusSchema.optional(),
});

export type EmailListQueryType = z.infer<typeof emailListQuerySchema>;

export const emailThreadParamsSchema = z.object({
  threadId: z.string().min(1),
});

export type EmailThreadParamsType = z.infer<typeof emailThreadParamsSchema>;

export const emailInboxSummaryQuerySchema = z.object({
  gmailAccountId: z.string().min(1).optional(),
});

export type EmailInboxSummaryQueryType = z.infer<
  typeof emailInboxSummaryQuerySchema
>;

export const emailSyncSchema = z.object({
  gmailAccountId: z.string().min(1).optional(),
  query: z.string().min(1).max(200).optional(),
  maxResults: z.coerce.number().int().min(1).max(500).optional(),
});

export type EmailSyncType = z.infer<typeof emailSyncSchema>;

export const emailAnalyzeSchema = z.object({
  gmailAccountId: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type EmailAnalyzeType = z.infer<typeof emailAnalyzeSchema>;

const toUpperEnum = (value: unknown): string | undefined =>
  typeof value === "string" ? value.trim().toUpperCase() : undefined;

const toNullableString = (value: unknown): string | null =>
  typeof value === "string" && value.trim().length > 0 ? value : null;

const toNullableDate = (value: unknown): Date | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value !== "string" || value.trim().length === 0) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Output of the triage task, shaped to the `EmailAnalysis` row it is persisted
 * into: both enums are required, while the reply and task fields stay nullable
 * because they only apply to certain prepared actions. Models occasionally
 * return title-case enums or empty strings, so values are normalized here and
 * the rest of the pipeline stays strict.
 */
export const emailClassificationResponseSchema = z.object({
  category: z.preprocess(toUpperEnum, emailTriageCategorySchema),
  preparedAction: z.preprocess(toUpperEnum, emailPreparedActionSchema),
  summary: z.string(),
  reasoning: z.string(),
  replyDraft: z.preprocess(toNullableString, z.string().nullable()),
  taskTitle: z.preprocess(toNullableString, z.string().nullable()),
  dueDate: z.preprocess(toNullableDate, z.date().nullable()),
});

export type EmailClassificationResponseType = z.infer<
  typeof emailClassificationResponseSchema
>;
