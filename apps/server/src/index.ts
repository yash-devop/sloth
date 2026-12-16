import { serverEnv } from "@repo/env/server-env";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from "express";
import { errorResponse } from "@/lib/http";
import { auth } from "@/lib/better-auth";
import { corsConfig } from "@/lib/cors";
import { errorMiddleware } from "@/middlewares/error.middleware";
import { versionRouter } from "@/modules/version/version.route";

const app = express();

app.use(express.json());
app.use(cors(corsConfig));
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use("/api", versionRouter);

app.use((_req, res) => {
  errorResponse(res, 404, "NOT_FOUND", "Route not found");
});

app.use(errorMiddleware);

app.listen(serverEnv.PORT, () => {
  console.log(`Server started on Port ${serverEnv.PORT}`);
});
