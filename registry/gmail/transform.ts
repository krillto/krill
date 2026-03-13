export function normalizeMessage(raw: any) {
  return {
    id: raw.id,
    threadId: raw.threadId,
    labelIds: raw.labelIds ?? [],
    snippet: raw.snippet,
  };
}

export function normalizeLabel(raw: any) {
  return {
    id: raw.id,
    name: raw.name,
    type: raw.type,
    messagesTotal: raw.messagesTotal,
    messagesUnread: raw.messagesUnread,
  };
}
