import type { ZodType } from "@repo/schemas";

export type AiProviderConfigType = {
  apiKey: string;
  model: string;
};

export type GenerateJsonParamsType<T> = {
  prompt: string;
  schema: ZodType<T>;
};

export type AiProviderType = {
  generateJson: <T>(params: GenerateJsonParamsType<T>) => Promise<T>;
};
