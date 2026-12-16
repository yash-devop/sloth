import { prisma } from "@repo/db";
import type { EmailSyncType } from "@repo/schemas";
import { isInvalidGrant } from "@/lib/google-gmail/errors";
import {
  fetchGmailMessage,
  listGmailMessageIds,
} from "@/lib/google-gmail/sync";
import { AppError } from "@/middlewares/error.middleware";
import { accountsService } from "@/modules/accounts/accounts.service";
import { emailAnalysisService } from "./email-analysis.service";
import type {
  SyncEmailsOptionsType,
  SyncGmailResultType,
} from "./email-sync.service.type";

const DEFAULT_QUERY = "in:inbox";
const DEFAULT_MAX_RESULTS = 100;
const INITIAL_QUERY = "in:inbox newer_than:90d";
const INITIAL_MAX_RESULTS = 200;

// Guards against duplicate initial syncs inside one process. Upserts make
// concurrent runs harmless, but a multi-instance deployment can still repeat
// the work until `lastEmailSyncAt` is set.
const syncing = new Set<string>();

export const emailSyncService = {
  syncEmails: async (
    userId: string,
    {
      gmailAccountId,
      query = DEFAULT_QUERY,
      maxResults = DEFAULT_MAX_RESULTS,
    }: SyncEmailsOptionsType,
  ): Promise<SyncGmailResultType> => {
    const { gmailClient, account } =
      await accountsService.getAuthorizedGmailClient(userId, gmailAccountId);

    const throwRevokedAccess = async (): Promise<never> => {
      await accountsService.markDisconnected(account.id, "invalid_grant");

      throw new AppError(
        "Gmail access was revoked. Reconnect this account.",
        409,
        "CONFLICT",
      );
    };

    let messageIds: string[];

    try {
      messageIds = await listGmailMessageIds(gmailClient, {
        query,
        maxResults,
      });
    } catch (error) {
      if (isInvalidGrant(error)) await throwRevokedAccess();

      throw error;
    }

    let saved = 0;
    let failed = 0;

    for (const messageId of messageIds) {
      try {
        const parsed = await fetchGmailMessage(gmailClient, messageId);

        if (!parsed.id) {
          failed += 1;
          continue;
        }

        const emailFields = {
          threadId: parsed.threadId || null,
          historyId: parsed.historyId,
          messageIdHeader: parsed.messageIdHeader,
          sender: parsed.from,
          recipients: parsed.to,
          subject: parsed.subject,
          body: parsed.body,
          html: parsed.html,
          snippet: parsed.snippet,
          labels: parsed.labels,
          receivedAt: parsed.receivedAt,
        };

        await prisma.email.upsert({
          where: {
            gmailAccountId_gmailMessageId: {
              gmailAccountId: account.id,
              gmailMessageId: parsed.id,
            },
          },
          create: {
            userId,
            gmailAccountId: account.id,
            gmailMessageId: parsed.id,
            ...emailFields,
          },
          update: emailFields,
        });

        saved += 1;
      } catch (error) {
        if (isInvalidGrant(error)) await throwRevokedAccess();

        failed += 1;
        console.error(`Failed to sync Gmail message ${messageId}`, error);
      }
    }

    await prisma.gmailAccount.update({
      where: { id: account.id },
      data: { lastEmailSyncAt: new Date() },
    });

    return { fetched: messageIds.length, saved, failed };
  },

  startInitial: (userId: string, gmailAccountId: string): void => {
    if (syncing.has(gmailAccountId)) return;

    syncing.add(gmailAccountId);

    void emailSyncService
      .syncEmails(userId, {
        gmailAccountId,
        query: INITIAL_QUERY,
        maxResults: INITIAL_MAX_RESULTS,
      })
      .then(() =>
        emailAnalysisService.enqueuePending(userId, { gmailAccountId }),
      )
      .catch((error: unknown) => {
        console.error("Initial Gmail sync failed", error);
      })
      .finally(() => {
        syncing.delete(gmailAccountId);
      });
  },

  syncNow: async (
    userId: string,
    input: EmailSyncType,
  ): Promise<SyncGmailResultType> => {
    const result = await emailSyncService.syncEmails(userId, input);

    void emailAnalysisService
      .enqueuePending(userId, { gmailAccountId: input.gmailAccountId })
      .catch((error: unknown) => {
        console.error("Failed to enqueue email analysis", error);
      });

    return result;
  },
};
