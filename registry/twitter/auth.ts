// Bearer-token helper for Twitter API v2.

export interface AuthConfig {
  bearer_token: string;
}

export function getAuthHeaders(config: AuthConfig): Record<string, string> {
  return {
    Authorization: `Bearer ${config.bearer_token}`,
  };
}
