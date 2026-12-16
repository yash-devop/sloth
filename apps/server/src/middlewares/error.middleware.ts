import { Prisma } from "@repo/db";
import type { ErrorCodeType } from "@repo/schemas";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "@/errors/app-error";
import { errorResponse } from "@/lib/http";

const mapPrismaCode = (
  code: string,
): { status: number; code: ErrorCodeType } => {
  switch (code) {
    case "P2002":
      return { status: 409, code: "ALREADY_PRESENT" };
    case "P2025":
      return { status: 404, code: "NOT_FOUND" };
    default:
      return { status: 409, code: "CONFLICT" };
  }
};

export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ZodError) {
    return errorResponse(
      res,
      400,
      "VALIDATION_ERROR",
      "Invalid request payload",
      err.issues,
    );
  }

  if (err instanceof Prisma.Prisma.PrismaClientKnownRequestError) {
    const mapped = mapPrismaCode(err.code);

    return errorResponse(
      res,
      mapped.status,
      mapped.code,
      "Database constraint error",
      err.meta,
    );
  }

  if (err instanceof Prisma.Prisma.PrismaClientValidationError) {
    return errorResponse(
      res,
      400,
      "VALIDATION_ERROR",
      "Database validation error",
    );
  }

  if (err instanceof AppError) {
    return errorResponse(res, err.status, err.code, err.message, err.meta);
  }

  console.error("Unhandled error", err);

  return errorResponse(res, 500, "INTERNAL_ERROR", "Something went wrong");
};
