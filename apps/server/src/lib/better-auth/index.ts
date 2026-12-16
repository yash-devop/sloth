import { prisma } from "@repo/db";
import { serverEnv } from "@repo/env/server-env";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { accountsService } from "@/modules/accounts/accounts.service";
import { emailSyncService } from "@/modules/email-sync/email-sync.service";
import { allowedOrigins } from "@/lib/cors";
import type { OAuthAccountType } from "./index.type";

/**
 * Links the mailbox after an OAuth link. Failures are logged instead of
 * thrown: a mail-sync problem must never block the sign-in flow.
 */
const handleAccountLinked = async (
  account: OAuthAccountType,
): Promise<void> => {
  try {
    const gmailAccount = await accountsService.linkGmailAccount(account);

    if (gmailAccount && !gmailAccount.lastEmailSyncAt) {
      emailSyncService.startInitialSync(account.userId, gmailAccount.id);
    }
  } catch (error) {
    console.error("Failed to sync Gmail account", error);
  }
};

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  secret: serverEnv.BETTER_AUTH_SECRET,
  baseURL: serverEnv.BETTER_AUTH_URL,
  socialProviders: {
    /**
     * If your Google Cloud project's OAuth consent screen has an "External"
     * user type and its publishing status is set to "Testing", the refresh
     * token expires after 7 days (unless you only request basic profile
     * scopes like userinfo.email, userinfo.profile, or openid).
     */
    google: {
      clientId: serverEnv.GOOGLE_CLIENT_ID,
      clientSecret: serverEnv.GOOGLE_CLIENT_SECRET,
      accessType: "offline", // it means that google please send refresh token also.
      prompt: "consent",
      scope: [
        "openid",
        "email",
        "profile",
        // "https://www.googleapis.com/auth/gmail.readonly",    // commented bcoz gmail.modify already has this.
        "https://www.googleapis.com/auth/gmail.modify", // visit: https://developers.google.com/workspace/gmail/api/auth/scopes
      ],
    },
  },
  trustedOrigins: allowedOrigins,
  advanced: {
    defaultCookieAttributes: {
      sameSite: serverEnv.BETTER_AUTH_URL.startsWith("https://")
        ? "none"
        : "lax",
    },
  },
  databaseHooks: {
    account: {
      create: {
        after: async (account) => {
          await handleAccountLinked(account);
        },
      },
      update: {
        after: async (account) => {
          await handleAccountLinked(account);
        },
      },
    },
  },
});
