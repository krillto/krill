import type { ConnectorDefinition } from "../types/connector.js";

interface MappedConnector {
  name: string;
  definition: ConnectorDefinition;
  root: string;
}

export function generateMcpConfig(connectors: MappedConnector[]): string {
  const payload = {
    version: 1,
    generated_by: "@krillto/krill",
    connectors: connectors.map((connector) => ({
      name: connector.name,
      root: connector.root,
      base_url: connector.definition.config.base_url,
      auth_type: connector.definition.config.auth.type,
      reads: Object.keys(connector.definition.reads),
      actions: Object.keys(connector.definition.actions),
      triggers: Object.keys(connector.definition.triggers),
    })),
  };

  return `${JSON.stringify(payload, null, 2)}\n`;
}
