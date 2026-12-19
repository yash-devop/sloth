import { okResponse } from "@/lib/http";
import type {
  ApproveTriageBodyType,
  EmailListQueryType,
  TriageIdType,
} from "@repo/schemas";
import type { Request, Response } from "express";
import { triageService } from "./triage.service";

export const triageController = {
  getFeeds: async (
    req: Request<unknown, unknown, unknown, EmailListQueryType>,
    res: Response,
  ) => {
    const data = await triageService.getFeeds(req.user.id, req.query);

    okResponse(res, data, "Feeds collected successfully.");
  },

  approve: async (
    req: Request<TriageIdType, unknown, ApproveTriageBodyType>,
    res: Response,
  ) => {
    const data = await triageService.approve(
      req.user.id,
      req.params.id,
      req.body,
    );

    okResponse(res, data, "Triage item approved.");
  },
  dismiss: async (req: Request<TriageIdType>, res: Response) => {
    const data = await triageService.dismiss(req.user.id, req.params.id);

    okResponse(res, data, "Triage item dismissed.");
  },
};
