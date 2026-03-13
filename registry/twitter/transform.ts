export function normalizeTweet(raw: any) {
  return {
    id: raw.id,
    text: raw.text,
    author_id: raw.author_id,
    created_at: raw.created_at,
  };
}
