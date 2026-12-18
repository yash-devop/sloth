import { Router } from "express";
import { authMiddleware } from "@/middlewares/auth.middleware";
import { accountsRouter } from "@/modules/accounts/accounts.route";
import { emailSyncRouter } from "@/modules/email-sync/email-sync.route";
import { emailRouter } from "@/modules/email/email.route";
import { tasksRouter } from "@/modules/tasks/tasks.route";
import { triageRouter } from "@/modules/triage/triage.route";

const v1Router = Router() as Router;

v1Router.use(authMiddleware);
v1Router.use(emailRouter);
v1Router.use(emailSyncRouter);
v1Router.use(accountsRouter);
v1Router.use(triageRouter);
v1Router.use(tasksRouter);

export const versionRouter = Router() as Router;

versionRouter.use("/v1", v1Router);
