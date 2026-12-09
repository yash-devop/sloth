-- DropIndex
DROP INDEX "email_gmailAccountId_receivedAt_idx";

-- AlterTable
ALTER TABLE "email" ADD COLUMN     "messageIdHeader" TEXT;
