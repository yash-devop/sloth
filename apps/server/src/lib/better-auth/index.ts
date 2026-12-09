import { prisma } from "@repo/db";
import { serverEnv } from "@repo/env/server-env";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { allowedOrigins } from "../cors";
import { emailSyncService } from "../../modules/email/email-sync.service";
import { sendEmail } from "../nodemailer";
import { EMAIL_EXPIRES_IN } from "../nodemailer";
import {
  verificationEmail,
  withFrontendCallback,
} from "../nodemailer/template";
import type { GmailSyncAccountType } from "./index.type";

async function syncGmailAccount(account: GmailSyncAccountType) {
  if (account.providerId !== "google") return;

  try {
    const user = await prisma.user.findUnique({
      where: { id: account.userId },
      select: { email: true },
    });

    if (!user) return;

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

    const gmailAccount = await prisma.gmailAccount.upsert({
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

    if (!gmailAccount.lastEmailSyncAt) {
      emailSyncService.startInitial(account.userId, gmailAccount.id);
    }
  } catch (error) {
    // Never block the auth flow if mailbox provisioning fails.
    console.error("Failed to sync Gmail account", error);
  }
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  secret: serverEnv.BETTER_AUTH_SECRET,
  baseURL: serverEnv.BETTER_AUTH_URL,
  socialProviders: {
    /**  
     If your Google Cloud project's OAuth consent screen has an "External" user type and its publishing status is set to "Testing", the refresh token expires after 7 days (unless you only request basic profile scopes like userinfo.email, userinfo.profile, or openid).
    **/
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
  // account: {
  //   accountLinking: {
  //     enabled: true,
  //     trustedProviders: ["google"],
  //     allowDifferentEmails: true,
  //   },
  // },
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
          console.log("[Account Create] ", account);
          // await syncGmailAccount(account);
        },
      },
      update: {
        after: async (account) => {
          console.log("[Account Update] ", account);
          await syncGmailAccount(account);
        },
      },
    },
  },
});
