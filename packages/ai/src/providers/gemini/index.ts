import {
  AiError,
  type AiProviderConfigType,
  type AiProviderType,
} from "@repo/ai/core";
import { GoogleGenAI } from "@google/genai";
import { triageToJSONSchema } from "@repo/schemas";
import { TRIAGE_SYSTEM_PROMPT } from "../../tasks/triage";

const stripCodeFences = (value: string): string =>
  value
    .replace(/^\s*```(?:json)?/i, "")
    .replace(/```\s*$/i, "")
    .trim();

export const createGeminiProvider = ({
  apiKey,
  model,
}: AiProviderConfigType): AiProviderType => {
  if (!apiKey) {
    throw new AiError("Gemini API key is required", "MISSING_API_KEY");
  }

  const client = new GoogleGenAI({ apiKey });

  return {
    generateJson: async ({ prompt, schema }) => {
      let responseText: string | undefined;

      try {
        const response = await client.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction: TRIAGE_SYSTEM_PROMPT,
            temperature: 0.2,
            responseMimeType: "application/json",
            responseJsonSchema: triageToJSONSchema,
          },
        });
        responseText = response.text;
      } catch (error) {
        throw new AiError("Gemini request failed", "REQUEST_FAILED", {
          cause: error,
        });
      }

      if (!responseText) {
        throw new AiError("No response from Gemini API", "EMPTY_RESPONSE");
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(stripCodeFences(responseText));
      } catch (error) {
        throw new AiError("Model returned invalid JSON", "INVALID_JSON", {
          cause: error,
        });
      }

      try {
        return schema.parse(parsed);
      } catch (error) {
        throw new AiError(
          "Model returned an invalid response",
          "INVALID_RESPONSE",
          { cause: error },
        );
      }
    },
  };
};
