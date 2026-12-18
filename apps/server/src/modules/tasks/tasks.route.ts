import {
  validateBodyMiddleware,
  validateQueryMiddleware,
} from "@/middlewares/validate.middleware";
import {
  actionTaskQuerySchema,
  actionTasksInputSchema,
} from "@repo/schemas";
import { Router } from "express";
import { tasksController } from "./tasks.controller";

export const tasksRouter = Router() as Router;

tasksRouter.get(
  "/tasks",
  validateQueryMiddleware(actionTaskQuerySchema),
  tasksController.getTasks,
);

tasksRouter.post(
  "/tasks",
  validateQueryMiddleware(actionTaskQuerySchema),
  validateBodyMiddleware(actionTasksInputSchema),
  tasksController.addTasks,
);
