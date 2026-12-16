import type { EmailSyncType } from "@repo/schemas";
import type { gmail_v1 } from "googleapis";
import { GmailApiError, toGmailApiError } from "./errors";
import { parseGmailMessage } from "./parse-gmail-message";
import type { ParsedGmailEmailType } from "./parse-gmail-message.types";

const DEFAULT_QUERY = "in:inbox";
const DEFAULT_MAX_RESULTS = 50;

type ListGmailMessageIdsOptionsType = Pick<
  EmailSyncType,
  "query" | "maxResults"
>;

export const listGmailMessageIds = async (
  gmailClient: gmail_v1.Gmail,
  {
    query = DEFAULT_QUERY,
    maxResults = DEFAULT_MAX_RESULTS,
  }: ListGmailMessageIdsOptionsType = {},
): Promise<string[]> => {
  const messageIds: string[] = [];
  let pageToken: string | undefined;

  do {
    let response;

    try {
      response = await gmailClient.users.messages.list({
        userId: "me",
        q: query,
        maxResults,
        pageToken,
      });
    } catch (error) {
      throw toGmailApiError(error);
    }

    const list = response.data;

    for (const message of list.messages ?? []) {
      if (message.id && messageIds.length < maxResults) {
        messageIds.push(message.id);
      }
    }

    pageToken = list.nextPageToken ?? undefined;
  } while (pageToken && messageIds.length < maxResults);

  return messageIds;
};

export const getGmailHistoryId = async (
  gmailClient: gmail_v1.Gmail,
): Promise<string> => {
  let response;

  try {
    response = await gmailClient.users.getProfile({ userId: "me" });
  } catch (error) {
    throw toGmailApiError(error);
  }

  const historyId = response.data.historyId;

  if (!historyId) {
    throw new GmailApiError(
      "Gmail did not return a history id",
      "GMAIL_API_ERROR",
    );
  }

  return String(historyId);
};

export const listGmailHistoryMessageIds = async (
  gmailClient: gmail_v1.Gmail,
  startHistoryId: string,
): Promise<{ messageIds: string[]; historyId: string }> => {
  const messageIds: string[] = [];
  let pageToken: string | undefined;
  let historyId = startHistoryId;

  do {
    let response;

    try {
      response = await gmailClient.users.history.list({
        userId: "me",
        startHistoryId,
        historyTypes: ["messageAdded"],
        pageToken,
      });
    } catch (error) {
      const gmailError = toGmailApiError(error);

      // Gmail returns 404 when startHistoryId is too old to query.
      if (gmailError.statusCode === 404) {
        throw new GmailApiError(
          "Gmail history is no longer available. Run a full sync.",
          "HISTORY_EXPIRED",
          404,
          gmailError.message,
        );
      }

      throw gmailError;
    }

    const history = response.data;

    for (const record of history.history ?? []) {
      for (const added of record.messagesAdded ?? []) {
        if (added.message?.id) messageIds.push(added.message.id);
      }
    }

    historyId = history.historyId ?? historyId;
    pageToken = history.nextPageToken ?? undefined;
  } while (pageToken);

  return { messageIds: [...new Set(messageIds)], historyId };
};

export const fetchGmailMessage = async (
  gmailClient: gmail_v1.Gmail,
  messageId: string,
): Promise<ParsedGmailEmailType> => {
  let response;

  try {
    response = await gmailClient.users.messages.get({
      userId: "me",
      id: messageId,
      format: "full",
    });
  } catch (error) {
    throw toGmailApiError(error);
  }

  return parseGmailMessage(response.data);
};
