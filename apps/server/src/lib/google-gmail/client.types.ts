import type { gmail_v1 } from "googleapis";

export type GmailCredentialsType = {
  clientId: string;
  clientSecret: string;
  accessToken?: string | null;
  refreshToken?: string | null;
  accessTokenExpiresAt?: Date | null;
};

export type RefreshedGmailTokensType = {
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpiresAt?: Date;
};

export type GmailClientType = gmail_v1.Gmail;
