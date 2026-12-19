import type { gmail_v1 } from "googleapis";

function buildReplySubject(subject: string): string {
  const trimmed = subject.trim();
  return /^re:/i.test(trimmed) ? trimmed : `Re: ${trimmed}`;
}

// RFC 5322 headers are 7-bit ASCII; non-ASCII text must use RFC 2047
// encoded-words or Gmail reinterprets the UTF-8 bytes as Latin-1.
function encodeHeaderValue(value: string): string {
  return /^[\x20-\x7E]*$/.test(value)
    ? value
    : `=?UTF-8?B?${Buffer.from(value, "utf-8").toString("base64")}?=`;
}

function formatAddress(address: string): string {
  const trimmed = address.trim();
  const match = /^(.*?)\s*<([^>]+)>$/.exec(trimmed);

  if (!match) return trimmed;

  const name = match[1];
  const email = match[2];

  return name ? `${encodeHeaderValue(name)} <${email}>` : `<${email}>`;
}

function encodeBase64Url(input: string): string {
  return Buffer.from(input, "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export const sendReply = async (
  gmailClient: gmail_v1.Gmail,
  {
    to,
    subject,
    body,
    threadId,
    inReplyTo,
    references,
  }: {
    to: string;
    subject: string;
    body: string;
    threadId: string | null;
    inReplyTo: string | null;
    references: string | null;
  },
) => {
  const replySubject = buildReplySubject(subject);

  const headers = [
    `To: ${formatAddress(to)}`,
    `Subject: ${encodeHeaderValue(replySubject)}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset="UTF-8"`,
  ];

  if (inReplyTo) {
    headers.push(`In-Reply-To: ${inReplyTo}`);
  }
  if (references) {
    headers.push(`References: ${references}`);
  }

  const rawMessage = `${headers.join("\r\n")}\r\n\r\n${body}`;
  const raw = encodeBase64Url(rawMessage);

  const response = await gmailClient.users.messages.send({
    userId: "me",
    requestBody: {
      threadId,
      raw,
    },
  });
  return response.data;
};
