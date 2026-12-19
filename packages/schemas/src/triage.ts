import z from "zod";

/**
 * Approving a triage item only carries the reply edits for now. Task fields
 * land with the `CREATE_TASK` action handler, so they stay out until something
 * reads them.
 */
export const approveTriageBodySchema = z.object({
  editedSendReplyBody: z.string().trim().min(1).optional(),
});

export const triageIdSchema = z.object({
  id: z.string().min(1),
});

export type ApproveTriageBodyType = z.infer<typeof approveTriageBodySchema>;
export type TriageIdType = z.infer<typeof triageIdSchema>;
