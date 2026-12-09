/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `gmail_account` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "GmailAccountStatus" ADD VALUE 'TOKEN_EXPIRED';

-- CreateIndex
CREATE UNIQUE INDEX "gmail_account_userId_key" ON "gmail_account"("userId");
