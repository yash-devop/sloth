import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { accountsRouter } from "./accounts/accounts.route";
import { emailRouter } from "./email/email.route";
import { triageRouter } from "./triage/triage.route";

const v1Router = Router() as Router;

v1Router.use(authMiddleware);
v1Router.use(triageRouter);
v1Router.use(emailRouter);
v1Router.use(accountsRouter);

export const versionRouter = Router() as Router;

versionRouter.use("/v1", v1Router);
