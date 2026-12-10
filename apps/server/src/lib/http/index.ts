import type { Response } from "express";
import type {
  ApiEnvelopeType,
  ApiResponseType,
  ErrorCodeType,
} from "@/types/http.type";

const send = <T>(
  res: ApiResponseType<T>,
  status: number,
  data: T,
  message: string,
): ApiResponseType<T> =>
  res.status(status).json({
    status,
    data,
    message,
    error: null,
    success: true,
  });

export const okResponse = <T>(
  res: ApiResponseType<T>,
  data: T,
  message: string = "Ok",
): ApiResponseType<T> => send(res, 200, data, message);

export const createdResponse = <T>(
  res: Response<ApiEnvelopeType<T>>,
  data: T,
  message: string = "Created",
): ApiResponseType<T> => send(res, 201, data, message);

export const errorResponse = (
  res: Response<ApiEnvelopeType<null>>,
  status: number,
  code: ErrorCodeType,
  message: string,
  details?: unknown,
): ApiResponseType<null> =>
  res.status(status).json({
    status,
    data: null,
    message,
    error: { code, message, details: details ?? null },
    success: false,
  });
