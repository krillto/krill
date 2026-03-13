export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
}

export interface GmailLabel {
  id: string;
  name: string;
  type: string;
  messagesTotal: number;
  messagesUnread: number;
}
