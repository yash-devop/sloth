import type { Prisma } from "@repo/db";
import type { gmail_v1 } from "googleapis";

export type GmailConnectionType = {
  gmailClient: gmail_v1.Gmail;
  account: Prisma.GmailAccount;
};
