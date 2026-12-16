import z from "zod";
import { gmailAccountStatusSchema } from "./common";

export const accountIdSchema = z.object({
  id: z.string().min(1),
});

export type AccountIdType = z.infer<typeof accountIdSchema>;

/** Response shape of a linked mailbox. */
export const accountSummarySchema = z.object({
  id: z.string(),
  email: z.string(),
  status: gmailAccountStatusSchema,
  createdAt: z.coerce.date(),
  lastEmailSyncAt: z.coerce.date().nullable(),
});

export type AccountSummaryType = z.infer<typeof accountSummarySchema>;
