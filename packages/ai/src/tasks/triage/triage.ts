import type { AiProviderType } from "@repo/ai/core";
import {
  emailTriageResponseSchema,
  type EmailTriageInputType,
  type EmailTriageResponseType,
} from "@repo/schemas";
import { buildTriagePrompt } from "./prompt";

export const triageEmail = (
  userInput: EmailTriageInputType,
  ai: AiProviderType,
): Promise<EmailTriageResponseType> =>
  ai.generateJson({
    prompt: buildTriagePrompt(userInput),
    schema: emailTriageResponseSchema,
  });
