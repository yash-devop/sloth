export type TriageConfigType = {
  apiKey: string;
  model: string;
};

export type TriageErrorCodeType =
  "REQUEST_FAILED" | "EMPTY_RESPONSE" | "INVALID_JSON" | "INVALID_RESPONSE";
