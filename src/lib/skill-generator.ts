import type { Framework } from "../types/config.js";
import type { ConnectorDefinition } from "../types/connector.js";
import { serializeValue } from "./utils.js";

interface SkillConnector {
  name: string;
  definition: ConnectorDefinition;
}

export function generateConnectorSkillMarkdown(connector: SkillConnector): string {
  return buildSkillDocument({
    title: `${connector.definition.config.display_name} Connector`,
    description: connector.definition.config.description,
    framework: "openclaw",
    connectors: [connector],
  });
}

export function generateWorkspaceSkillMarkdown(options: {
  framework: Framework;
  connectors: SkillConnector[];
}): string {
  return buildSkillDocument({
    title: "Krill Connector Skill",
    description: "Generated connector reference for installed Krill connectors.",
    framework: options.framework,
    connectors: options.connectors,
  });
}

function buildSkillDocument(options: {
  title: string;
  description: string;
  framework: Framework;
  connectors: SkillConnector[];
}): string {
  const connectorNames = options.connectors.map((connector) => `  - ${connector.name}`).join("\n");
  const body = options.connectors.map(renderConnectorSection).join("\n\n");

  return `---
name: krill-connectors
description: ${options.description}
framework: ${options.framework}
generated_by: "@krillto/krill"
connectors:
${connectorNames}
---

# ${options.title}

${body}
`;
}

function renderConnectorSection({ name, definition }: SkillConnector): string {
  const reads = Object.entries(definition.reads)
    .map(([key, value]) => renderOperation("Read", key, value.description, [`Method: ${value.method}`, `Path: ${value.path}`, renderParams(value.params), renderReturns(value.returns)]))
    .join("\n\n");

  const actions = Object.entries(definition.actions)
    .map(([key, value]) => renderOperation("Action", key, value.description, [`Method: ${value.method}`, `Path: ${value.path}`, `Risk: ${value.risk}`, renderParams(value.params)]))
    .join("\n\n");

  const triggers = Object.entries(definition.triggers)
    .map(([key, value]) => renderOperation("Trigger", key, value.description, [`Event: ${value.event}`, value.filter ? `Filter: ${serializeValue(value.filter)}` : undefined, renderReturns(value.returns)]))
    .join("\n\n");

  return `## ${definition.config.display_name} \`${name}\`

Base URL: ${definition.config.base_url}
Auth: ${definition.config.auth.type}

### Reads

${reads || "No reads defined."}

### Actions

${actions || "No actions defined."}

### Triggers

${triggers || "No triggers defined."}
`;
}

function renderOperation(kind: string, name: string, description: string, lines: Array<string | undefined>): string {
  const details = lines.filter(Boolean).map((line) => `- ${line}`).join("\n");
  return `#### ${kind}: \`${name}\`

${description}

${details}`;
}

function renderParams(params: Record<string, unknown> | undefined): string | undefined {
  if (!params || Object.keys(params).length === 0) {
    return undefined;
  }

  const values = Object.entries(params).map(([key, value]) => `${key}: ${serializeValue(value)}`);
  return `Params: ${values.join("; ")}`;
}

function renderReturns(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  return `Returns: ${serializeValue(value)}`;
}
