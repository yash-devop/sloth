import type { Request, Response } from "express";
import { triageService } from "./triage.service";
import type { EmailListQueryType, EmailTriageInputType } from "@repo/schemas";
import { okResponse } from "@/lib/http";

export const triageController = {
  getFeeds: async (
    req: Request<unknown, unknown, unknown, EmailListQueryType>,
    res: Response,
  ) => {
    const data = await triageService.getFeeds(req.user.id, req.query);

    okResponse(res, data, "Feeds collected successfully.");
  },
};
