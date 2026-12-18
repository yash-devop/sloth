-- DropIndex
DROP INDEX "action_task_emailAnalysisId_key";

-- CreateIndex
CREATE INDEX "action_task_emailAnalysisId_idx" ON "action_task"("emailAnalysisId");
