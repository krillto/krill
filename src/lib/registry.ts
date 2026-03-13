import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

import type { ConnectorConfigFile, ConnectorDefinition, RegistryIndexEntry } from "../types/connector.js";
import { exists, levenshtein } from "./utils.js";

const registryRoot = resolveRegistryRoot();

export async function getRegistryIndex(): Promise<RegistryIndexEntry[]> {
  const indexPath = join(registryRoot, "index.json");
  const raw = await readFile(indexPath, "utf8");
  return JSON.parse(raw) as RegistryIndexEntry[];
}

export async function getRegistryEntry(name: string): Promise<RegistryIndexEntry | null> {
  const index = await getRegistryIndex();
  return index.find((entry) => entry.name === name) ?? null;
}

export async function getRegistryConnectorDir(name: string): Promise<string> {
  const directoryPath = join(registryRoot, name);
  if (!(await exists(directoryPath))) {
    throw new Error(`Connector '${name}' not found in registry.`);
  }

  return directoryPath;
}

export async function listRegistryConnectorFiles(name: string): Promise<string[]> {
  const directory = await getRegistryConnectorDir(name);
  const entries = await readdir(directory, { withFileTypes: true });
  return entries.filter((entry) => entry.isFile()).map((entry) => entry.name).sort();
}

export async function loadConnectorDefinition(name: string): Promise<ConnectorDefinition> {
  const directory = await getRegistryConnectorDir(name);

  const [configRaw, readsRaw, actionsRaw, triggersRaw] = await Promise.all([
    readFile(join(directory, "config.yaml"), "utf8"),
    readFile(join(directory, "reads.yaml"), "utf8"),
    readFile(join(directory, "actions.yaml"), "utf8"),
    readFile(join(directory, "triggers.yaml"), "utf8"),
  ]);

  return {
    config: YAML.parse(configRaw) as ConnectorConfigFile,
    reads: (YAML.parse(readsRaw) as ConnectorDefinition["reads"]) ?? {},
    actions: (YAML.parse(actionsRaw) as ConnectorDefinition["actions"]) ?? {},
    triggers: (YAML.parse(triggersRaw) as ConnectorDefinition["triggers"]) ?? {},
  };
}

export async function suggestConnectorName(input: string): Promise<string | null> {
  const index = await getRegistryIndex();
  const ranked = index
    .map((entry) => ({
      name: entry.name,
      score: levenshtein(input.toLowerCase(), entry.name.toLowerCase()),
    }))
    .sort((left, right) => left.score - right.score);

  if (!ranked[0] || ranked[0].score > 3) {
    return null;
  }

  return ranked[0].name;
}

function resolveRegistryRoot(): string {
  let current = dirname(fileURLToPath(import.meta.url));

  while (true) {
    const candidate = join(current, "registry");
    const indexPath = join(candidate, "index.json");

    if (existsSync(indexPath)) {
      return candidate;
    }

    const parent = dirname(current);
    if (parent === current) {
      break;
    }

    current = parent;
  }

  return join(dirname(fileURLToPath(import.meta.url)), "..", "registry");
}
