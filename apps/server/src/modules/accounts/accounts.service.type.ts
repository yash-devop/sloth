import type { Prisma } from "@repo/db";
import type { gmail_v1 } from "googleapis";

export type AccountType = Pick<
  Prisma.GmailAccount,
  "id" | "email" | "status" | "createdAt" | "lastEmailSyncAt"
>;

export type GmailAccountType = Prisma.GmailAccount;

export type AuthorizedGmailClientType = {
  gmailClient: gmail_v1.Gmail;
  account: GmailAccountType;
};
