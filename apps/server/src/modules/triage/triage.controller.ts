import type { EmailInputType } from "@repo/schemas";
import type { Request, Response } from "express";
import { okResponse } from "@/lib/http";
import { triageService } from "./triage.service";

export const triageController = {
  classify: async (
    req: Request<unknown, unknown, EmailInputType>,
    res: Response,
  ): Promise<void> => {
    const data = await triageService.classify(req.body);

    okResponse(res, data, "Email triage completed");
  },
};
