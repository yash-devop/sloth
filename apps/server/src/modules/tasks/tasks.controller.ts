import type {
  CreateActionTaskQueryType,
  CreateActionTasksInputType,
  TaskIdParamsType,
  UpdateActionTaskBodyType,
} from "@repo/schemas";
import type { Request, Response } from "express";
import { okResponse } from "@/lib/http";
import { taskService } from "./tasks.service";

export const tasksController = {
  addTasks: async (
    req: Request<
      unknown,
      unknown,
      CreateActionTasksInputType,
      CreateActionTaskQueryType
    >,
    res: Response,
  ): Promise<void> => {
    const data = await taskService.addTasks(req.user.id, req.query, req.body);

    okResponse(res, data, "Tasks created successfully.");
  },

  getTasks: async (
    req: Request<unknown, unknown, unknown, CreateActionTaskQueryType>,
    res: Response,
  ): Promise<void> => {
    const data = await taskService.getTasks(req.user.id, req.query);

    okResponse(res, data, "Tasks fetched successfully.");
  },

  updateTask: async (
    req: Request<TaskIdParamsType, unknown, UpdateActionTaskBodyType>,
    res: Response,
  ): Promise<void> => {
    const data = await taskService.updateTask(
      req.user.id,
      req.params,
      req.body,
    );

    okResponse(res, data, "Task updated successfully.");
  },
};
