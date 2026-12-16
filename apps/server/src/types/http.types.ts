import type { ApiEnvelopeType } from "@repo/schemas";
import type { Response } from "express";

/** Express response already narrowed to the shared API envelope. */
export type ApiResponseType<T> = Response<ApiEnvelopeType<T>>;
