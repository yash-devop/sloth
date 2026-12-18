-- DropColumn
ALTER TABLE "action_task" DROP COLUMN "gmailThreadId";

-- AlterTable
ALTER TABLE "action_task" ADD COLUMN "emailId" TEXT;

-- Backfill existing tasks that were linked through their analysis
UPDATE "action_task" AS t
SET "emailId" = a."emailId"
FROM "email_analysis" AS a
WHERE t."emailAnalysisId" = a."id";

-- CreateIndex
CREATE INDEX "action_task_emailId_idx" ON "action_task"("emailId");

-- AddForeignKey
ALTER TABLE "action_task" ADD CONSTRAINT "action_task_emailId_fkey" FOREIGN KEY ("emailId") REFERENCES "email"("id") ON DELETE SET NULL ON UPDATE CASCADE;
