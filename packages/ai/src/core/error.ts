export type AiErrorCodeType =
  | "MISSING_API_KEY"
  | "REQUEST_FAILED"
  | "EMPTY_RESPONSE"
  | "INVALID_JSON"
  | "INVALID_RESPONSE";

export class AiError extends Error {
  readonly code: AiErrorCodeType;

  constructor(
    message: string,
    code: AiErrorCodeType,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "AiError";
    this.code = code;
  }
}
