import { validateQueryMiddleware } from "@/middlewares/validate.middleware";
import { emailListQuerySchema } from "@repo/schemas";
import { Router } from "express";
import { triageController } from "./triage.controller";

export const triageRouter = Router() as Router;

triageRouter.get(
  "/triage",
  validateQueryMiddleware(emailListQuerySchema),
  triageController.getFeeds,
);
