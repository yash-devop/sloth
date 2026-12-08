import { Response } from "express";
import {
  TApiEnvelopeType,
  TApiResponseType,
  TErrorCodeType,
} from "../../types/http.type";

const send = <T>(
  res: TApiResponseType<T>,
  status: number,
  data: T,
  message: string,
): TApiResponseType<T> =>
  res.status(status).json({
    status,
    data,
    message,
    error: null,
    success: true,
  });

export const okResponse = <T>(
  res: TApiResponseType<T>,
  data: T,
  message: string = "Ok",
): TApiResponseType<T> => send(res, 200, data, message);

export const createdResponse = <T>(
  res: Response<TApiEnvelopeType<T>>,
  data: T,
  message: string = "Created",
): TApiResponseType<T> => send(res, 201, data, message);

export const errorResponse = (
  res: Response<TApiEnvelopeType<null>>,
  status: number,
  code: TErrorCodeType,
  message: string,
  details?: unknown,
): TApiResponseType<null> =>
  res.status(status).json({
    status,
    data: null,
    message,
    error: { code, message, details: details ?? null },
    success: false,
  });
