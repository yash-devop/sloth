import { prisma } from "@repo/db";
import type { EmailSyncResultType, EmailSyncType } from "@repo/schemas";
import { AppError } from "@/errors/app-error";
import { isInvalidGrant } from "@/lib/google-gmail/errors";
import {
  fetchGmailMessage,
  listGmailMessageIds,
} from "@/lib/google-gmail/sync";
import { accountsService } from "@/modules/accounts/accounts.service";
import {
  ANALYZE_BATCH_SIZE,
  emailAnalysisService,
} from "@/modules/email/email-analysis.service";

const DEFAULT_QUERY = "in:inbox";
const DEFAULT_MAX_RESULTS = 100;
const INITIAL_QUERY = "in:inbox newer_than:90d";
const INITIAL_MAX_RESULTS = 200;

// Guards against duplicate initial syncs inside one process. Upserts make
// concurrent runs harmless, but a multi-instance deployment can still repeat
// the work until `lastEmailSyncAt` is set.
const syncing = new Set<string>();

/** Queueing is best-effort: a failed enqueue must not fail the sync. */
const queueAnalysis = (userId: string, gmailAccountId: string): void => {
  void emailAnalysisService
    .enqueuePending(userId, {
      gmailAccountId,
      limit: ANALYZE_BATCH_SIZE,
    })
    .catch((error: unknown) => {
      console.error("Failed to enqueue email analysis", error);
    });
};

export const emailSyncService = {
  /**
   * Pulls the requested messages out of Gmail, upserts them, then queues the
   * new ones for triage.
   */
  syncEmails: async (
    userId: string,
    {
      gmailAccountId,
      query = DEFAULT_QUERY,
      maxResults = DEFAULT_MAX_RESULTS,
    }: EmailSyncType,
  ): Promise<EmailSyncResultType> => {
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

    queueAnalysis(userId, account.id);

    return { fetched: messageIds.length, saved, failed };
  },

  /** First sync after a mailbox is connected; runs in the background. */
  startInitialSync: (userId: string, gmailAccountId: string): void => {
    if (syncing.has(gmailAccountId)) return;

    syncing.add(gmailAccountId);

    void emailSyncService
      .syncEmails(userId, {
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
