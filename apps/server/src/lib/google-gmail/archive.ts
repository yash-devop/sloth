import type { gmail_v1 } from "googleapis";

export async function archiveThread(
  gmailClient: gmail_v1.Gmail,
  threadId: string,
) {
  const response = await gmailClient.users.threads.modify({
    userId: "me",
    id: threadId,
    requestBody: {
      removeLabelIds: ["INBOX"],
    },
  });

  return response.data;
}
