import { AppError } from "@/errors/app-error";
import { archiveThread } from "@/lib/google-gmail/archive";
import { sendReply } from "@/lib/google-gmail/send-reply";
import { accountsService } from "@/modules/accounts/accounts.service";
import type { EmailPreparedActionType } from "@repo/schemas";
import type {
  ActionContextType,
  ActionHandlerType,
  ActionResultType,
} from "./action.types";

const toActionResult = ({ analysis }: ActionContextType): ActionResultType => ({
  analysisId: analysis.id,
  actionStatus: "APPROVED",
  preparedAction: analysis.preparedAction,
  actedAt: new Date(),
});

export const sendReplyAction: ActionHandlerType = async (context) => {
  const { userId, email, analysis, body } = context;
  const finalReply = body.editedSendReplyBody ?? analysis.replyDraft;

  if (!finalReply) {
    throw new AppError("No reply body available to send", 422, "REQUIRED");
  }

  const { gmailClient } = await accountsService.getAuthorizedGmailClient(
    userId,
    email.gmailAccountId,
  );

  await sendReply(gmailClient, {
    to: email.sender,
    body: finalReply,
    subject: email.subject,
    threadId: email.threadId,
    inReplyTo: email.messageIdHeader,
    references: email.messageIdHeader,
  });

  return toActionResult(context);
};

export const archiveAction: ActionHandlerType = async (context) => {
  const { threadId } = context.email;

  if (!threadId) {
    throw new AppError("Email has no thread to archive", 422, "REQUIRED");
  }

  const { gmailClient } = await accountsService.getAuthorizedGmailClient(
    context.userId,
    context.email.gmailAccountId,
  );

  await archiveThread(gmailClient, threadId);

  return toActionResult(context);
};

export const createTaskAction: ActionHandlerType = async () => {
  throw new AppError(
    "CREATE_TASK is not implemented yet",
    501,
    "INTERNAL_ERROR",
  );
};

export const ACTION_TOOLS = {
  SEND_REPLY: sendReplyAction,
  ARCHIVE: archiveAction,
  CREATE_TASK: createTaskAction,
} satisfies Record<EmailPreparedActionType, ActionHandlerType>;
