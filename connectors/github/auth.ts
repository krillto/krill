// OAuth2 helper for GitHub.
// Users own this file and can customize it.

export interface AuthConfig {
  client_id: string;
  client_secret: string;
  redirect_uri: string;
}

export function getAuthorizationUrl(config: AuthConfig): string {
  const params = new URLSearchParams({
    client_id: config.client_id,
    redirect_uri: config.redirect_uri,
    scope: "repo notifications read:user",
  });

  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

export async function exchangeCodeForToken(
  config: AuthConfig,
  code: string,
): Promise<{ access_token: string; token_type: string; scope: string }> {
  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      client_id: config.client_id,
      client_secret: config.client_secret,
      code,
      redirect_uri: config.redirect_uri,
    }),
  });

  return response.json();
}

export async function refreshToken(): Promise<null> {
  return null;
}
