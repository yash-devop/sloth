import type { EmailSyncType } from "@repo/schemas";
import type { Request, Response } from "express";
import { okResponse } from "@/lib/http";
import { emailSyncService } from "./email-sync.service";

export const emailSyncController = {
  syncEmails: async (
    req: Request<unknown, unknown, EmailSyncType>,
    res: Response,
  ): Promise<void> => {
    const data = await emailSyncService.syncEmails({
      ...req.body,
      userId: req.user.id,
    });

    okResponse(res, data, "Emails synced successfully");
  },
};
