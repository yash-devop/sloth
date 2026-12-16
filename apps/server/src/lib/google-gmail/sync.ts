import type { EmailSyncType } from "@repo/schemas";
import type { gmail_v1 } from "googleapis";
import { toGmailApiError } from "./errors";
import { parseGmailMessage } from "./parse-gmail-message";
import type { ParsedGmailEmailType } from "./parse-gmail-message.types";

const DEFAULT_QUERY = "in:inbox";
const DEFAULT_MAX_RESULTS = 100;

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
