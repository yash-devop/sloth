import type { Response } from "express";
import { ERROR_CODES } from "@/constants/error-codes";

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

export type ApiResponseType<T> = Response<ApiEnvelopeType<T>>;
