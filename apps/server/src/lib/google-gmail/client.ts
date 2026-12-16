import { google } from "googleapis";
import type {
  GmailClientType,
  GmailCredentialsType,
  RefreshedGmailTokensType,
} from "./client.types";

/**
 * Builds a Gmail client from raw credentials. Token persistence is the
 * caller's job: `onTokensRefreshed` receives the refreshed tokens so a service
 * can store them without this adapter knowing about the database.
 */
export const createGmailClient = (
  credentials: GmailCredentialsType,
  onTokensRefreshed?: (tokens: RefreshedGmailTokensType) => void,
): GmailClientType => {
  const oauthClient = new google.auth.OAuth2({
    clientId: credentials.clientId,
    clientSecret: credentials.clientSecret,
  });

  oauthClient.setCredentials({
    access_token: credentials.accessToken,
    refresh_token: credentials.refreshToken,
    expiry_date: credentials.accessTokenExpiresAt?.getTime(),
  });

  if (onTokensRefreshed) {
    oauthClient.on("tokens", (tokens) => {
      const refreshed: RefreshedGmailTokensType = {};

      if (tokens.access_token) refreshed.accessToken = tokens.access_token;
      if (tokens.refresh_token) refreshed.refreshToken = tokens.refresh_token;
      if (tokens.expiry_date) {
        refreshed.accessTokenExpiresAt = new Date(tokens.expiry_date);
      }

      if (Object.keys(refreshed).length > 0) onTokensRefreshed(refreshed);
    });
  }

  return google.gmail({ version: "v1", auth: oauthClient });
};
