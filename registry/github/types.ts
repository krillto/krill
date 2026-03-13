// TypeScript types for the GitHub connector.
// Auto-used by agents that support typed responses.

export interface Notification {
  id: string;
  reason: string;
  title: string;
  type: "Issue" | "PullRequest" | "Release" | "Discussion";
  repo: string;
  url: string;
  unread: boolean;
  updated_at: string;
}

export interface Issue {
  number: number;
  title: string;
  state: "open" | "closed";
  body: string;
  author: string;
  labels: string[];
  created_at: string;
  updated_at: string;
  url: string;
}

export interface Repository {
  id: number;
  name: string;
  description: string | null;
  stars: number;
  language: string | null;
  url: string;
  private: boolean;
  updated_at: string;
}
