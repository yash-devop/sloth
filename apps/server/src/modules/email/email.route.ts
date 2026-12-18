import {
  emailAnalyzeSchema,
  emailIdSchema,
  emailInboxSummaryQuerySchema,
  emailListQuerySchema,
} from "@repo/schemas";
import { Router } from "express";
import {
  validateBodyMiddleware,
  validateParamsMiddleware,
  validateQueryMiddleware,
} from "@/middlewares/validate.middleware";
import { emailController } from "./email.controller";

export const emailRouter = Router() as Router;

emailRouter.get(
  "/emails",
  validateQueryMiddleware(emailListQuerySchema),
  emailController.getEmails,
);

emailRouter.get(
  "/emails/summary",
  validateQueryMiddleware(emailInboxSummaryQuerySchema),
  emailController.summary,
);

emailRouter.post(
  "/emails/analyze",
  validateBodyMiddleware(emailAnalyzeSchema),
  emailController.analyzeEmails,
);

emailRouter.get(
  "/emails/:emailId",
  validateParamsMiddleware(emailIdSchema),
  emailController.getEmail,
);
