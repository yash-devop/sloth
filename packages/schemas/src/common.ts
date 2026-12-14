import z from "zod";

export const emailPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);

export type EmailPriorityType = z.infer<typeof emailPrioritySchema>;

export const EMAIL_PRIORITIES = emailPrioritySchema.options;

export const EMAIL_PRIORITY_META: Record<
  EmailPriorityType,
  { label: string; description: string }
> = {
  LOW: {
    label: "Low",
    description: "No action needed soon; informational or low-value",
  },
  MEDIUM: {
    label: "Medium",
    description: "Worth reading and handling within a few days",
  },
  HIGH: {
    label: "High",
    description: "Important and time-sensitive; respond today",
  },
  URGENT: {
    label: "Urgent",
    description: "Requires immediate attention; deadlines or blockers",
  },
};

/**
 * The PRD's strict triage contract: every thread gets exactly one category and
 * exactly one prepared action. The category is what the feed filters on; the
 * action is what the human approves. Never add a category without a mapping.
 */
export const emailTriageCategorySchema = z.enum([
  "REQUIRES_REPLY",
  "ACTION_TASK",
  "FYI",
  "NOISE",
]);

export type EmailTriageCategoryType = z.infer<typeof emailTriageCategorySchema>;

export const EMAIL_TRIAGE_CATEGORIES = emailTriageCategorySchema.options;

export const emailPreparedActionSchema = z.enum([
  "SEND_REPLY",
  "CREATE_TASK",
  "ARCHIVE",
]);

export type EmailPreparedActionType = z.infer<typeof emailPreparedActionSchema>;

export const EMAIL_PREPARED_ACTIONS = emailPreparedActionSchema.options;

export const EMAIL_PREPARED_ACTION_META: Record<
  EmailPreparedActionType,
  { label: string; description: string }
> = {
  SEND_REPLY: {
    label: "Review Draft",
    description: "Approve or edit a pre-written reply, then send it",
  },
  CREATE_TASK: {
    label: "Add Task",
    description: "Approve the extracted task and due date",
  },
  ARCHIVE: {
    label: "Archive",
    description: "Remove the INBOX label once the user approves",
  },
};

export const EMAIL_TRIAGE_CATEGORY_META: Record<
  EmailTriageCategoryType,
  {
    label: string;
    description: string;
    preparedAction: EmailPreparedActionType;
  }
> = {
  REQUIRES_REPLY: {
    label: "Requires Reply",
    description:
      "Direct human question, lead inquiry, scheduling request, or active client thread awaiting a response",
    preparedAction: "SEND_REPLY",
  },
  ACTION_TASK: {
    label: "Action Task",
    description:
      "Deliverable, deadline, invoice, payment, or commitment that needs handling but not an immediate email reply",
    preparedAction: "CREATE_TASK",
  },
  FYI: {
    label: "FYI",
    description:
      "Receipts, shipping updates, status alerts, or CC threads worth knowing",
    preparedAction: "ARCHIVE",
  },
  NOISE: {
    label: "Noise",
    description:
      "Cold outreach, newsletters, automated marketing, social notifications",
    preparedAction: "ARCHIVE",
  },
};

export const emailToneSchema = z.enum([
  "PROFESSIONAL",
  "FRIENDLY",
  "FORMAL",
  "CONCISE",
  "NONE",
]);

export type EmailToneType = z.infer<typeof emailToneSchema>;

export const emailStatusSchema = z.enum([
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
]);

export type EmailStatusType = z.infer<typeof emailStatusSchema>;

/**
 * Query strings arrive as text, so `"false"` must map to `false`.
 * `z.coerce.boolean()` would turn `"false"` into `true`, hence the transform.
 */
export const emailBooleanQuerySchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export type EmailBooleanQueryType = z.infer<typeof emailBooleanQuerySchema>;
