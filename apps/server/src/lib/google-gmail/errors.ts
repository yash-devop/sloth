type GmailErrorCodeType =
  | "TOKEN_EXPIRED"
  | "RATE_LIMITED"
  | "HISTORY_EXPIRED"
  | "GMAIL_API_ERROR";

type GoogleErrorShapeType = {
  response?: {
    status?: number;
    data?: { error?: string | { message?: string } };
  };
  message?: string;
};

export class GmailApiError extends Error {
  readonly code: GmailErrorCodeType;
  readonly statusCode?: number;

  constructor(
    message: string,
    code: GmailErrorCodeType,
    statusCode?: number,
    cause?: string,
  ) {
    super(message, { cause });
    this.name = "GmailApiError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const toGmailApiError = (error: unknown): GmailApiError => {
  if (error instanceof GmailApiError) return error;

  const shape = (error ?? {}) as GoogleErrorShapeType;
  const statusCode = shape.response?.status;
  const apiError = shape.response?.data?.error;
  const message =
    shape.message ??
    (typeof apiError === "object" ? apiError.message : undefined) ??
    "Unknown Gmail API error";

  if (apiError === "invalid_grant" || statusCode === 401) {
    return new GmailApiError(
      "Gmail access expired. Reconnect this account.",
      "TOKEN_EXPIRED",
      statusCode,
      message,
    );
  }

  if (statusCode === 429) {
    return new GmailApiError(
      "Gmail API rate limit exceeded. Try again later.",
      "RATE_LIMITED",
      statusCode,
      message,
    );
  }

  if (statusCode === 410) {
    return new GmailApiError(
      "Gmail history is no longer available. Run a full sync.",
      "HISTORY_EXPIRED",
      statusCode,
      message,
    );
  }

  return new GmailApiError(message, "GMAIL_API_ERROR", statusCode, message);
};
