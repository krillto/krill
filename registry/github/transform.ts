// Response normalization for GitHub API.
// Users can customize these transforms.

export function normalizeNotification(raw: any) {
  return {
    id: raw.id,
    reason: raw.reason,
    title: raw.subject?.title,
    type: raw.subject?.type,
    repo: raw.repository?.full_name,
    url: raw.subject?.url,
    unread: raw.unread,
    updated_at: raw.updated_at,
  };
}

export function normalizeIssue(raw: any) {
  return {
    number: raw.number,
    title: raw.title,
    state: raw.state,
    body: raw.body,
    author: raw.user?.login,
    labels: raw.labels?.map((label: any) => label.name) ?? [],
    created_at: raw.created_at,
    updated_at: raw.updated_at,
    url: raw.html_url,
  };
}

export function normalizeRepo(raw: any) {
  return {
    id: raw.id,
    name: raw.full_name,
    description: raw.description,
    stars: raw.stargazers_count,
    language: raw.language,
    url: raw.html_url,
    private: raw.private,
    updated_at: raw.updated_at,
  };
}
