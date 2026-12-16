import { emailSyncSchema } from "@repo/schemas";
import { Router } from "express";
import { validateBodyMiddleware } from "@/middlewares/validate.middleware";
import { emailSyncController } from "./email-sync.controller";

export const emailSyncRouter = Router() as Router;

emailSyncRouter.post(
  "/emails/sync",
  validateBodyMiddleware(emailSyncSchema),
  emailSyncController.syncEmails,
);
