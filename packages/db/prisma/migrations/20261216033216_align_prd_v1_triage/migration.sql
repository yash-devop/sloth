/*
  Warnings:

  - You are about to drop the column `actionItems` on the `email_analysis` table. All the data in the column will be lost.
  - You are about to drop the column `deadlines` on the `email_analysis` table. All the data in the column will be lost.
  - You are about to drop the column `intent` on the `email_analysis` table. All the data in the column will be lost.
  - You are about to drop the column `priority` on the `email_analysis` table. All the data in the column will be lost.
  - You are about to drop the column `requiresReply` on the `email_analysis` table. All the data in the column will be lost.
  - You are about to drop the column `suggestedTone` on the `email_analysis` table. All the data in the column will be lost.
  - Added the required column `historyId` to the `email` table without a default value. This is not possible if the table is not empty.
  - Added the required column `preparedAction` to the `email_analysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reasoning` to the `email_analysis` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `category` on the `email_analysis` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "Category" AS ENUM ('REQUIRES_REPLY', 'ACTION_TASK', 'FYI', 'NOISE');

-- CreateEnum
CREATE TYPE "PreparedAction" AS ENUM ('SEND_REPLY', 'CREATE_TASK', 'ARCHIVE');

-- CreateEnum
CREATE TYPE "ActionStatus" AS ENUM ('PENDING', 'APPROVED', 'DISMISSED');

-- AlterTable
ALTER TABLE "email" ADD COLUMN     "historyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "email_analysis" DROP COLUMN "actionItems",
DROP COLUMN "deadlines",
DROP COLUMN "intent",
DROP COLUMN "priority",
DROP COLUMN "requiresReply",
DROP COLUMN "suggestedTone",
ADD COLUMN     "actionStatus" "ActionStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "dueDate" TIMESTAMP(3),
ADD COLUMN     "preparedAction" "PreparedAction" NOT NULL,
ADD COLUMN     "reasoning" TEXT NOT NULL,
ADD COLUMN     "taskTitle" TEXT,
DROP COLUMN "category",
ADD COLUMN     "category" "Category" NOT NULL;

-- CreateTable
CREATE TABLE "action_task" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3),
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "gmailThreadId" TEXT,
    "emailAnalysisId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "action_task_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "action_task_emailAnalysisId_key" ON "action_task"("emailAnalysisId");

-- CreateIndex
CREATE INDEX "action_task_userId_isCompleted_idx" ON "action_task"("userId", "isCompleted");

-- CreateIndex
CREATE INDEX "email_analysis_actionStatus_idx" ON "email_analysis"("actionStatus");

-- AddForeignKey
ALTER TABLE "action_task" ADD CONSTRAINT "action_task_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "action_task" ADD CONSTRAINT "action_task_emailAnalysisId_fkey" FOREIGN KEY ("emailAnalysisId") REFERENCES "email_analysis"("id") ON DELETE SET NULL ON UPDATE CASCADE;
