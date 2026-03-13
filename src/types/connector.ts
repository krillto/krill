export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type AuthType = "oauth2" | "api_key" | "bearer" | "none";
export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface ParamSpec {
  type?: string;
  description?: string;
  default?: unknown;
  enum?: string[];
  optional?: boolean;
  required?: boolean;
  const?: string;
  items?: string;
  max?: number;
}

export interface ConnectorOperation {
  description: string;
  method?: HttpMethod;
  path?: string;
  params?: Record<string, ParamSpec>;
  returns?: unknown;
}

export interface ConnectorRead extends ConnectorOperation {
  method: Extract<HttpMethod, "GET">;
}

export interface ConnectorAction extends ConnectorOperation {
  method: Exclude<HttpMethod, "GET">;
  risk: RiskLevel;
}

export interface ConnectorTrigger {
  description: string;
  event: string;
  filter?: Record<string, unknown>;
  returns?: unknown;
}

export interface ConnectorConfigFile {
  name: string;
  display_name: string;
  description: string;
  version: string;
  base_url: string;
  auth: {
    type: AuthType;
    authorization_url?: string;
    token_url?: string;
    scopes?: string[];
  };
  rate_limit?: {
    requests_per_second?: number;
    strategy?: string;
  };
  headers?: Record<string, string>;
}

export interface ConnectorDefinition {
  config: ConnectorConfigFile;
  reads: Record<string, ConnectorRead>;
  actions: Record<string, ConnectorAction>;
  triggers: Record<string, ConnectorTrigger>;
}

export interface RegistryIndexEntry {
  name: string;
  displayName: string;
  category: string;
  description: string;
  version: string;
  status: "stable" | "beta" | "alpha";
  reads: number;
  actions: number;
  triggers: number;
}
