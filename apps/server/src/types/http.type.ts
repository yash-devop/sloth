import { Response } from "express";
import { ErrorCodes } from "../constants/error-codes";

export type TErrorCodeType = (typeof ErrorCodes)[number];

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
