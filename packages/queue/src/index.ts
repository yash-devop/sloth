import { z } from "zod";

export const EMAIL_ANALYSIS_QUEUE = "email-analysis";

export const EMAIL_ANALYSIS_JOB_NAME = "analyze";

export const emailAnalysisJobSchema = z.object({
  emailId: z.string().min(1),
  userId: z.string().min(1),
  gmailAccountId: z.string().min(1),
});

export type EmailAnalysisJobType = z.infer<typeof emailAnalysisJobSchema>;
