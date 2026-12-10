import { Response } from "express";
import { ERROR_CODES } from "@/constants/error-codes";

export type TErrorCodeType = (typeof ERROR_CODES)[number];

export type TApiErrorType = {
  code: TErrorCodeType;
  message: string;
  details: unknown;
};

export type TApiEnvelopeType<T> = {
  status: number;
  data: T;
  message: string;
  error: TApiErrorType | null;
  success: boolean;
};

export type TApiResponseType<T> = Response<TApiEnvelopeType<T>>;
