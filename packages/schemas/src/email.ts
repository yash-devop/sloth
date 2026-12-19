import z from "zod";
import {
  emailActionStatusSchema,
  emailPreparedActionSchema,
  emailStatusSchema,
  emailTriageCategorySchema,
} from "./common";

/**
 * v1 links one mailbox per user (`GmailAccount.userId` is unique). The
 * `gmailAccountId` parameters are kept for forward compatibility and resolve
 * to that mailbox when omitted.
 */

export const emailIdSchema = z.object({
  emailId: z.string().min(1),
});

export type EmailIdType = z.infer<typeof emailIdSchema>;

export const emailTriageInputSchema = z.object({
  sender: z.email("Invalid email"),
  subject: z.string("Invalid subject").min(1).max(100),
  body: z.string().max(20_000),
  receivedAt: z.coerce.date("Invalid date"),
});

export type EmailTriageInputType = z.infer<typeof emailTriageInputSchema>;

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
export const emailTriageResponseSchema = z.object({
  category: z.preprocess(toUpperEnum, emailTriageCategorySchema),
  preparedAction: z.preprocess(toUpperEnum, emailPreparedActionSchema),
  summary: z.string(),
  reasoning: z.string(),
  replyDraft: z.preprocess(toNullableString, z.string().nullable()),
  taskTitle: z.preprocess(toNullableString, z.string().nullable()),
  dueDate: z.preprocess(toNullableDate, z.date().nullable()),
});

export type EmailTriageResponseType = z.infer<typeof emailTriageResponseSchema>;

export const triageToJSONSchema = z.toJSONSchema(emailTriageResponseSchema, {
  // JSON Schema has no date type; tell the model to send an ISO string, which
  // `toNullableDate` parses back into a Date.
  unrepresentable: ({ zodSchema }) =>
    zodSchema instanceof z.ZodDate
      ? { type: "string", description: "ISO 8601 date-time string, or null" }
      : undefined,
});
/**
 * Response contracts. The server derives these types for its handlers and the
 * client parses responses with the same schemas, so dates arrive as ISO
 * strings and are coerced back to `Date` by the parser.
 */

/** Analysis columns exposed in the feed list. */
export const emailAnalysisSummarySchema = z.object({
  category: emailTriageCategorySchema,
  preparedAction: emailPreparedActionSchema,
  summary: z.string(),
  taskTitle: z.string().nullable(),
  dueDate: z.coerce.date().nullable(),
});

export type EmailAnalysisSummaryType = z.infer<
  typeof emailAnalysisSummarySchema
>;

export const emailSummarySchema = z.object({
  id: z.string(),
  threadId: z.string().nullable(),
  sender: z.string(),
  subject: z.string(),
  snippet: z.string().nullable(),
  labels: z.array(z.string()),
  status: emailStatusSchema,
  receivedAt: z.coerce.date(),
  emailAnalysis: emailAnalysisSummarySchema.nullable(),
});

export type EmailSummaryType = z.infer<typeof emailSummarySchema>;

export const emailDetailSchema = emailSummarySchema.extend({
  recipients: z.array(z.string()),
  body: z.string(),
  html: z.string().nullable(),
});

export type EmailDetailType = z.infer<typeof emailDetailSchema>;

export const emailSyncResultSchema = z.object({
  fetched: z.number().int().nonnegative(),
  saved: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
});

export type EmailSyncResultType = z.infer<typeof emailSyncResultSchema>;

export const inboxSummarySchema = z.object({
  new: z.number().int().nonnegative(),
  requiresReply: z.number().int().nonnegative(),
  tasks: z.number().int().nonnegative(),
  noise: z.number().int().nonnegative(),
});

export type InboxSummaryType = z.infer<typeof inboxSummarySchema>;
