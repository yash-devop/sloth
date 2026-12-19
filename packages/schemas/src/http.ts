/**
 * Envelope returned by every API endpoint. Clients unwrap `data`; `error` is
 * only populated when `success` is false.
 */
export const ERROR_CODES = [
  "INTERNAL_ERROR",
  "VALIDATION_ERROR",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "ALREADY_PRESENT",
  "INVALID",
  "REQUIRED",
  "FAILED",
  "CONFLICT",
  "BAD_REQUEST",
] as const;

export type ErrorCodeType = (typeof ERROR_CODES)[number];

export type ApiErrorType = {
  code: ErrorCodeType;
  message: string;
  details: unknown;
};

export type ApiEnvelopeType<T> = {
  status: number;
  data: T;
  message: string;
  error: ApiErrorType | null;
  success: boolean;
};
