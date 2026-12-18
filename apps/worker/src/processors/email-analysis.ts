import { createAiProvider } from "@repo/ai/providers";
import { classifyEmail } from "@repo/ai/triage";
import { prisma } from "@repo/db";
import { workerEnv } from "@repo/env/worker-env";
import { type TriageJobType } from "@repo/queue/triage-queue";
import { UnrecoverableError, type Job } from "bullmq";

const BODY_LIMIT = 20_000;
const SUBJECT_LIMIT = 100;

const aiProvider = createAiProvider({
  apiKey: workerEnv.GEMINI_API_KEY,
  model: workerEnv.GEMINI_MODEL,
});

const extractAddress = (value: string): string => {
  const match = /<([^>]+)>/.exec(value);
  const address = (match?.[1] ?? value).trim();

  return address || "unknown@example.com";
};

const clampText = (value: string, limit: number): string =>
  Array.from(value).slice(0, limit).join("");

export const processEmailAnalysis = async (
  job: Job<TriageJobType>,
): Promise<{ processed: boolean }> => {
  const { emailId, userId } = job.data;

  const email = await prisma.email.findFirst({
    where: { id: emailId, userId },
    select: {
      id: true,
      sender: true,
      subject: true,
      body: true,
      receivedAt: true,
      status: true,
    },
  });

  if (!email) {
    throw new UnrecoverableError(`Email ${emailId} not found`);
  }

  if (email.status === "COMPLETED") {
    return { processed: false };
  }

  const { count } = await prisma.email.updateMany({
    where: { id: email.id, status: { not: "COMPLETED" } },
    data: { status: "PROCESSING" },
  });

  if (count === 0) {
    return { processed: false };
  }

  const analysis = await classifyEmail(
    {
      sender: extractAddress(email.sender),
      subject: clampText(email.subject.trim(), SUBJECT_LIMIT),
      body: clampText(email.body, BODY_LIMIT),
      receivedAt: email.receivedAt,
    },
    aiProvider,
  );

  await prisma.$transaction([
    prisma.emailAnalysis.upsert({
      where: { emailId: email.id },
      create: { emailId: email.id, ...analysis },
      update: { ...analysis },
    }),
    prisma.email.update({
      where: { id: email.id },
      data: { status: "COMPLETED" },
    }),
  ]);

  return { processed: true };
};
