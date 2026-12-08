export type SyncGmailOptionsType = {
  gmailAccountId?: string;
  query?: string;
  maxResults?: number;
};

export type SyncGmailResultType = {
  fetched: number;
  saved: number;
  failed: number;
};
