import type { AiProviderType } from "@repo/ai/core";
import {
  emailClassificationResponseSchema,
  type EmailClassificationResponseType,
  type EmailTriageInputType,
} from "@repo/schemas";
import { buildTriagePrompt } from "./prompt";

export const classifyEmail = (
  userInput: EmailTriageInputType,
  ai: AiProviderType,
): Promise<EmailClassificationResponseType> =>
  ai.generateJson({
    prompt: buildTriagePrompt(userInput),
    schema: emailClassificationResponseSchema,
  });
