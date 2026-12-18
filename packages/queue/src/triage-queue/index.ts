import { serverEnv } from "@repo/env/server-env";
import { Queue, type DefaultJobOptions } from "bullmq";
import { z } from "zod";

export const TRIAGE_QUEUE_NAME = "email-analysis";

export const TRIAGE_JOB_NAME = "analyze";

export const triageJobSchema = z.object({
  emailId: z.string().min(1),
  userId: z.string().min(1),
  gmailAccountId: z.string().min(1),
});

export type TriageJobType = z.infer<typeof triageJobSchema>;

const TRIAGE_JOB_OPTIONS: DefaultJobOptions = {
  attempts: 3,
  backoff: {
    type: "exponential",
    delay: 2_000,
  },
  removeOnComplete: {
    age: 3_600,
    count: 1_000,
  },
  removeOnFail: {
    age: 86_400,
  },
};

const triageQueue = new Queue<TriageJobType>(TRIAGE_QUEUE_NAME, {
  connection: {
    url: serverEnv.REDIS_URL,
    maxRetriesPerRequest: null,
  },
  defaultJobOptions: TRIAGE_JOB_OPTIONS,
});

export const enqueueTriageJobs = async (
  jobs: TriageJobType[],
): Promise<number> => {
  if (jobs.length === 0) return 0;

  await triageQueue.addBulk(
    jobs.map((data) => ({
      name: TRIAGE_JOB_NAME,
      data,
      opts: { jobId: data.emailId },
    })),
  );

  return jobs.length;
};
