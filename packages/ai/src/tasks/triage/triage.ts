import type { AiProviderType } from "@repo/ai/core";
import {
  emailClassificationResponseSchema,
  type EmailClassificationResponseType,
  type EmailInputType,
} from "@repo/schemas";
import { buildTriagePrompt } from "./prompt";

export const classifyEmail = (
  userInput: EmailInputType,
  ai: AiProviderType,
): Promise<EmailClassificationResponseType> =>
  ai.generateJson({
    prompt: buildTriagePrompt(userInput),
    schema: emailClassificationResponseSchema,
  });
