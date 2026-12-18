import {
  validateBodyMiddleware,
  validateParamsMiddleware,
  validateQueryMiddleware,
} from "@/middlewares/validate.middleware";
import {
  createActionTaskQuerySchema,
  createActionTasksInputSchema,
  taskIdParamsSchema,
  updateActionTaskBodySchema,
} from "@repo/schemas";
import { Router } from "express";
import { tasksController } from "./tasks.controller";

export const tasksRouter = Router() as Router;

tasksRouter.get(
  "/tasks",
  validateQueryMiddleware(createActionTaskQuerySchema),
  tasksController.getTasks,
);

tasksRouter.post(
  "/tasks",
  validateQueryMiddleware(createActionTaskQuerySchema),
  validateBodyMiddleware(createActionTasksInputSchema),
  tasksController.addTasks,
);

tasksRouter.patch(
  "/tasks/:taskId",
  validateParamsMiddleware(taskIdParamsSchema),
  validateBodyMiddleware(updateActionTaskBodySchema),
  tasksController.updateTask,
);
