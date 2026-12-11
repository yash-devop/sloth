import type { AiProviderConfigType, AiProviderType } from "@repo/ai/core";
import { createGeminiProvider } from "./gemini";

export const createAiProvider = (
  config: AiProviderConfigType,
): AiProviderType => createGeminiProvider(config);
