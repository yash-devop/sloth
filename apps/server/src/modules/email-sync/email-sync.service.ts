import { AppError } from "@/errors/app-error";
import { GmailApiError } from "@/lib/google-gmail/errors";
import {
  fetchGmailMessage,
  getGmailHistoryId,
  listGmailHistoryMessageIds,
  listGmailMessageIds,
} from "@/lib/google-gmail/sync";
import { accountsService } from "@/modules/accounts/accounts.service";
import {
  ANALYZE_BATCH_SIZE,
  emailAnalysisService,
} from "@/modules/email/email-analysis.service";
import { prisma } from "@repo/db";
import type { EmailSyncResultType, EmailSyncType } from "@repo/schemas";

const DEFAULT_QUERY = "in:inbox";
const DEFAULT_MAX_RESULTS = 100;
const INITIAL_QUERY = "in:inbox newer_than:90d";
const INITIAL_MAX_RESULTS = 200;

// Guards against duplicate initial syncs inside one process. Upserts make
// concurrent runs harmless, but a multi-instance deployment can still repeat
// the work until `lastEmailSyncAt` is set.
const syncing = new Set<string>();

const isTokenExpiredError = (error: unknown): boolean =>
  error instanceof GmailApiError && error.code === "TOKEN_EXPIRED";

const isHistoryExpiredError = (error: unknown): boolean =>
  error instanceof GmailApiError && error.code === "HISTORY_EXPIRED";

export const emailSyncService = {
  /**
   * Pulls the requested messages out of Gmail, upserts them, then queues the
   * new ones for triage.
   */
  syncEmails: async ({
    userId,
    gmailAccountId,
    query = DEFAULT_QUERY,
    maxResults = DEFAULT_MAX_RESULTS,
  }: EmailSyncType & { userId: string }): Promise<EmailSyncResultType> => {
    const { gmailClient, account } =
      await accountsService.getAuthorizedGmailClient(userId, gmailAccountId);

    const throwRevokedAccess = async (): Promise<never> => {
      await accountsService.markDisconnected(account.id, "token_expired");

      throw new AppError(
        "Gmail access expired. Reconnect this account.",
        409,
        "CONFLICT",
      );
    };

    let messageIds: string[];
    let historyId: string;

    try {
      if (account.historyId) {
        try {
          const history = await listGmailHistoryMessageIds(
            gmailClient,
            account.historyId,
          );

          messageIds = history.messageIds;
          historyId = history.historyId;
        } catch (error) {
          if (!isHistoryExpiredError(error)) throw error;

          historyId = await getGmailHistoryId(gmailClient);
          messageIds = await listGmailMessageIds(gmailClient, {
            query,
            maxResults,
          });
        }
      } else {
        historyId = await getGmailHistoryId(gmailClient);
        messageIds = await listGmailMessageIds(gmailClient, {
          query,
          maxResults,
        });
      }
    } catch (error) {
      if (isTokenExpiredError(error)) await throwRevokedAccess();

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
        if (isTokenExpiredError(error)) await throwRevokedAccess();

        failed += 1;
        console.error(`Failed to sync Gmail message ${messageId}`, error);
      }
    }

    await prisma.gmailAccount.update({
      where: { id: account.id },
      data: { historyId, lastEmailSyncAt: new Date() },
    });

    void emailAnalysisService
      .enqueuePending(userId, {
        gmailAccountId,
        limit: ANALYZE_BATCH_SIZE,
      })
      .catch((error: unknown) => {
        console.error("Failed to enqueue email analysis", error);
      });

    return { fetched: messageIds.length, saved, failed };
  },

  /** First sync after a mailbox is connected; runs in the background. */
  startInitialSync: (userId: string, gmailAccountId: string): void => {
    if (syncing.has(gmailAccountId)) return;

    syncing.add(gmailAccountId);

    void emailSyncService
      .syncEmails({
        userId,
        gmailAccountId,
        query: INITIAL_QUERY,
        maxResults: INITIAL_MAX_RESULTS,
      })
      .catch((error: unknown) => {
        console.error("Initial Gmail sync failed", error);
      })
      .finally(() => {
        syncing.delete(gmailAccountId);
      });
  },
};
