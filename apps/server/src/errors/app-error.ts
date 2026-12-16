import type { ErrorCodeType } from "@repo/schemas";

/**
 * Domain error thrown by services. The error middleware maps it to the API
 * envelope, so HTTP status codes stay out of the service logic.
 */
export class AppError extends Error {
  status: number;
  code: ErrorCodeType;
  meta?: unknown;

  constructor(
    message: string,
    status = 500,
    code: ErrorCodeType = "INTERNAL_ERROR",
    meta?: unknown,
  ) {
    super(message);
    this.code = code;
    this.status = status;
    this.meta = meta;
  }
}
