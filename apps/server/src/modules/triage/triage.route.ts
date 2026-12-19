import {
  validateBodyMiddleware,
  validateParamsMiddleware,
  validateQueryMiddleware,
} from "@/middlewares/validate.middleware";
import {
  approveTriageBodySchema,
  emailListQuerySchema,
  triageIdSchema,
} from "@repo/schemas";
import { Router } from "express";
import { triageController } from "./triage.controller";

export const triageRouter = Router() as Router;

triageRouter.get(
  "/triage",
  validateQueryMiddleware(emailListQuerySchema),
  triageController.getFeeds,
);

triageRouter.post(
  "/triage/:id/approve",
  validateParamsMiddleware(triageIdSchema),
  validateBodyMiddleware(approveTriageBodySchema),
  triageController.approve,
);

triageRouter.post(
  "/triage/:id/dismiss",
  validateParamsMiddleware(triageIdSchema),
  triageController.dismiss,
);
