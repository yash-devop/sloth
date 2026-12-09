import { prisma } from "@repo/db";
import { serverEnv } from "@repo/env/server-env";
import type { OAuthAccountType } from "../../lib/better-auth/index.type";
import { createGmailClient } from "../../lib/google-gmail/client";
import { AppError } from "../../middlewares/error.middleware";
import type {
  AccountType,
  AuthorizedGmailClientType,
  GmailAccountType,
} from "./accounts.service.type";

export const accountsService = {
  list: async (userId: string): Promise<AccountType[]> =>
    prisma.gmailAccount.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        email: true,
        status: true,
        lastEmailSyncAt: true,
        createdAt: true,
      },
    }),

  markDisconnected: async (
    gmailAccountId: string,
    reason: string,
  ): Promise<void> => {
    await prisma.gmailAccount.update({
      where: { id: gmailAccountId },
      data: {
        status: "DISCONNECTED",
        disconnectedAt: new Date(),
        lastError: reason,
      },
    });
  },

  /**
   * Links the Gmail mailbox after a better-auth OAuth sign-in. Returns `null`
   * for other providers and unknown users so callers can skip linking.
   */
  linkGmailAccount: async (
    account: OAuthAccountType,
  ): Promise<GmailAccountType | null> => {
    if (account.providerId !== "google") return null;

    const user = await prisma.user.findUnique({
      where: { id: account.userId },
      select: { email: true },
    });

    if (!user) return null;

    const tokens = {
      email: user.email,
      scope: account.scope ?? null,
      ...(account.accessToken ? { accessToken: account.accessToken } : {}),
      ...(account.refreshToken ? { refreshToken: account.refreshToken } : {}),
      ...(account.accessTokenExpiresAt
        ? { accessTokenExpiresAt: account.accessTokenExpiresAt }
        : {}),
      ...(account.refreshTokenExpiresAt
        ? { refreshTokenExpiresAt: account.refreshTokenExpiresAt }
        : {}),
    };

    return prisma.gmailAccount.upsert({
      where: { googleAccountId: account.accountId },
      update: {
        ...tokens,
        status: "CONNECTED",
        disconnectedAt: null,
        lastError: null,
      },
      create: {
        userId: account.userId,
        googleAccountId: account.accountId,
        accessToken: account.accessToken ?? null,
        refreshToken: account.refreshToken ?? null,
        accessTokenExpiresAt: account.accessTokenExpiresAt ?? null,
        refreshTokenExpiresAt: account.refreshTokenExpiresAt ?? null,
        ...tokens,
      },
    });
  },

  /**
   * Loads the mailbox, enforces the connection state, and returns a client
   * whose refreshed tokens are persisted. Gmail adapters stay database-free;
   * the state machine and persistence live here.
   */
  getAuthorizedGmailClient: async (
    userId: string,
    gmailAccountId?: string,
  ): Promise<AuthorizedGmailClientType> => {
    const account = gmailAccountId
      ? await prisma.gmailAccount.findFirst({
          where: { id: gmailAccountId, userId },
        })
      : await prisma.gmailAccount.findUnique({ where: { userId } });

    if (!account) {
      throw new AppError("No connected Gmail account found", 404, "NOT_FOUND");
    }

    const isAccessExpired =
      account.accessTokenExpiresAt !== null &&
      account.accessTokenExpiresAt.getTime() <= Date.now();

    if (
      account.status === "DISCONNECTED" ||
      (isAccessExpired && !account.refreshToken)
    ) {
      if (account.status !== "DISCONNECTED") {
        await accountsService.markDisconnected(account.id, "access_expired");
      }

      throw new AppError(
        "Gmail access expired. Reconnect this account.",
        409,
        "CONFLICT",
      );
    }

    const gmailClient = createGmailClient(
      {
        clientId: serverEnv.GOOGLE_CLIENT_ID,
        clientSecret: serverEnv.GOOGLE_CLIENT_SECRET,
        accessToken: account.accessToken,
        refreshToken: account.refreshToken,
        accessTokenExpiresAt: account.accessTokenExpiresAt,
      },
      (tokens) => {
        // google-auth-library refreshes in memory; persist the new tokens so
        // the next request does not depend on a refresh happening again.
        void prisma.gmailAccount
          .update({ where: { id: account.id }, data: tokens })
          .catch((error: unknown) => {
            console.error("Failed to persist refreshed Gmail token", error);
          });
      },
    );

    return { gmailClient, account };
  },

  disconnect: async (userId: string, id: string): Promise<{ id: string }> => {
    const account = await prisma.gmailAccount.findFirst({
      where: {
        id,
        userId,
      },
      select: {
        id: true,
        googleAccountId: true,
      },
    });

    if (!account) throw new AppError("Account not found", 404, "NOT_FOUND");

    // Remove the linked Google credentials too; otherwise a later token
    // update can re-create the Gmail account and re-sync the inbox.
    await prisma.$transaction(async (tx) => {
      await tx.account.deleteMany({
        where: {
          userId,
          providerId: "google",
          accountId: account.googleAccountId,
        },
      });

      // Emails and their analysis are removed by the cascade.
      await tx.gmailAccount.delete({ where: { id: account.id } });
    });

    return {
      id: account.id,
    };
  },
};
