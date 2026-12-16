import {
  ActionStatus,
  Category,
  EmailStatus,
  GmailAccountStatus,
  PreparedAction,
} from "@repo/db/enums";
import z from "zod";

/**
 * Enum values are imported from the Prisma-generated module, so the database
 * schema stays the single source of truth. Everything else in this package is
 * hand-written to the API boundary it serves.
 */

export const emailTriageCategorySchema = z.enum(Category);

export type EmailTriageCategoryType = z.infer<typeof emailTriageCategorySchema>;

export const EMAIL_TRIAGE_CATEGORIES = emailTriageCategorySchema.options;

export const emailPreparedActionSchema = z.enum(PreparedAction);

export type EmailPreparedActionType = z.infer<typeof emailPreparedActionSchema>;

export const EMAIL_PREPARED_ACTIONS = emailPreparedActionSchema.options;

export const emailActionStatusSchema = z.enum(ActionStatus);

export type EmailActionStatusType = z.infer<typeof emailActionStatusSchema>;

export const EMAIL_ACTION_STATUSES = emailActionStatusSchema.options;

export const emailStatusSchema = z.enum(EmailStatus);

export type EmailStatusType = z.infer<typeof emailStatusSchema>;

export const EMAIL_STATUSES = emailStatusSchema.options;

export const gmailAccountStatusSchema = z.enum(GmailAccountStatus);

export type GmailAccountStatusType = z.infer<typeof gmailAccountStatusSchema>;

export const GMAIL_ACCOUNT_STATUSES = gmailAccountStatusSchema.options;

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

/**
 * The PRD's strict triage contract: every thread gets exactly one category and
 * exactly one prepared action. The category is what the feed filters on; the
 * action is what the human approves. Never add a category without a mapping.
 */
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
