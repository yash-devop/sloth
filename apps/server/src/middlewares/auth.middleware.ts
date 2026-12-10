import { fromNodeHeaders } from "better-auth/node";
import type { NextFunction, Request, Response } from "express";
import { auth } from "@/lib/better-auth";
import { AppError } from "./error.middleware";

export const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const headers = fromNodeHeaders(req.headers);

    const session = await auth.api.getSession({
      headers,
    });

    if (!session) {
      throw new AppError("Unauthorized Access", 401, "UNAUTHORIZED");
    }

    if (!session.user.emailVerified) {
      throw new AppError(
        "Verify your email address to continue",
        403,
        "FORBIDDEN",
      );
    }

    req.user = session.user;
    req.session = session.session;
    next();
  } catch (error) {
    next(error);
  }
};
