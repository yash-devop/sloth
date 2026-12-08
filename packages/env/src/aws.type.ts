import type z from "zod";
import type { awsEnvSchema } from "./aws";

export type AwsEnvType = z.infer<typeof awsEnvSchema>;
