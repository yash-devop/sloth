import { AppError } from "@/middlewares/error.middleware";
import { AiError } from "@repo/ai/core";
import { createAiProvider } from "@repo/ai/providers";
import { classifyEmail } from "@repo/ai/triage";
import { serverEnv } from "@repo/env/server-env";
import type {
  EmailClassificationResponseType,
  EmailInputType,
} from "@repo/schemas";

const aiProvider = createAiProvider({
  apiKey: serverEnv.GEMINI_API_KEY,
  model: serverEnv.GEMINI_MODEL,
});

export const triageService = {
  classify: async (
    emailInput: EmailInputType,
  ): Promise<EmailClassificationResponseType> => {
    try {
      return await classifyEmail(emailInput, aiProvider);
    } catch (error) {
      if (error instanceof AiError) {
        throw new AppError(error.message, 502, "FAILED", { cause: error });
      }

      throw error;
    }
  },
};
