import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import YAML from "yaml";

import type { KrillConfig } from "../types/config.js";
import type { ConnectorDefinition, RegistryIndexEntry } from "../types/connector.js";
import { generateConnectorSkillMarkdown } from "./skill-generator.js";
import { exists, safeRead } from "./utils.js";

export interface InstalledConnectorSummary {
  installedFiles: string[];
  overwritten: boolean;
}

export async function installConnector(options: {
  connectorName: string;
  registryDir: string;
  targetDir: string;
  config: KrillConfig;
  definition: ConnectorDefinition;
  registryEntry: RegistryIndexEntry;
}): Promise<InstalledConnectorSummary> {
  const sourceEntries = await readdir(options.registryDir, { withFileTypes: true });
  await mkdir(options.targetDir, { recursive: true });

  const installedFiles: string[] = [];

  for (const entry of sourceEntries.filter((item) => item.isFile()).sort((left, right) => left.name.localeCompare(right.name))) {
    const sourcePath = join(options.registryDir, entry.name);

    if (entry.name.endsWith(".ts") && !options.config.typescript) {
      const targetName = entry.name.replace(/\.ts$/, ".js");
      const targetPath = join(options.targetDir, targetName);
      const content = await readFile(sourcePath, "utf8");
      await writeFile(targetPath, transpileTypeScriptToJavaScript(content, entry.name), "utf8");
      installedFiles.push(targetPath);
      continue;
    }

    const targetPath = join(options.targetDir, entry.name);
    await copyFile(sourcePath, targetPath);
    installedFiles.push(targetPath);
  }

  if (options.config.auto_generate_skill) {
    const skillPath = join(options.targetDir, "SKILL.md");
    await writeFile(
      skillPath,
      generateConnectorSkillMarkdown({
        name: options.connectorName,
        definition: options.definition,
      }),
      "utf8",
    );
    installedFiles.push(skillPath);
  }

  return {
    installedFiles,
    overwritten: false,
  };
}

export async function connectorExists(targetDir: string): Promise<boolean> {
  return exists(targetDir);
}

export async function readConnectorDefinitionFromDirectory(directory: string): Promise<ConnectorDefinition> {
  const [configRaw, readsRaw, actionsRaw, triggersRaw] = await Promise.all([
    readFile(join(directory, "config.yaml"), "utf8"),
    readFile(join(directory, "reads.yaml"), "utf8"),
    readFile(join(directory, "actions.yaml"), "utf8"),
    readFile(join(directory, "triggers.yaml"), "utf8"),
  ]);

  return {
    config: YAML.parse(configRaw) as ConnectorDefinition["config"],
    reads: (YAML.parse(readsRaw) as ConnectorDefinition["reads"]) ?? {},
    actions: (YAML.parse(actionsRaw) as ConnectorDefinition["actions"]) ?? {},
    triggers: (YAML.parse(triggersRaw) as ConnectorDefinition["triggers"]) ?? {},
  };
}

export async function summarizeConnectorChanges(
  localDir: string,
  registryDir: string,
  typescript = true,
): Promise<Array<{ file: string; summary: string }>> {
  const files = (await readdir(registryDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();

  const results: Array<{ file: string; summary: string }> = [];

  for (const file of files) {
    const localName = !typescript && file.endsWith(".ts") ? file.replace(/\.ts$/, ".js") : file;
    const localPath = join(localDir, localName);
    const upstreamPath = join(registryDir, file);
    const [localContent, upstreamContent] = await Promise.all([
      safeRead(localPath),
      readFile(upstreamPath, "utf8"),
    ]);

    if (localContent === null) {
      results.push({ file: localName, summary: "missing locally" });
      continue;
    }

    if (localContent === upstreamContent) {
      results.push({ file: localName, summary: "no changes" });
      continue;
    }

    if (extname(file) === ".yaml") {
      results.push({ file: localName, summary: summarizeYamlDiff(file, localContent, upstreamContent) });
      continue;
    }

    results.push({ file: localName, summary: `${basename(localName)} changed upstream` });
  }

  return results;
}

function summarizeYamlDiff(file: string, localContent: string, upstreamContent: string): string {
  const localValue = (YAML.parse(localContent) as Record<string, unknown>) ?? {};
  const upstreamValue = (YAML.parse(upstreamContent) as Record<string, unknown>) ?? {};

  const localKeys = new Set(Object.keys(localValue));
  const upstreamKeys = Object.keys(upstreamValue);

  let added = 0;
  let modified = 0;

  for (const key of upstreamKeys) {
    if (!localKeys.has(key)) {
      added += 1;
      continue;
    }

    if (JSON.stringify(localValue[key]) !== JSON.stringify(upstreamValue[key])) {
      modified += 1;
    }
  }

  if (added === 0 && modified === 0) {
    return "local changes differ from upstream";
  }

  const noun = file.replace(".yaml", "");
  const parts: string[] = [];

  if (added > 0) {
    parts.push(`${added} new ${noun} ${added === 1 ? "added" : "added"} upstream`);
  }

  if (modified > 0) {
    parts.push(`${modified} ${noun} ${modified === 1 ? "modified" : "modified"} upstream`);
  }

  return parts.join(", ");
}

function transpileTypeScriptToJavaScript(source: string, filename: string): string {
  if (filename === "types.ts") {
    return `// Types removed for JavaScript projects.\n// Refer to types.ts in the registry version for the original definitions.\n`;
  }

  return source
    .replace(/export interface[\s\S]*?\}\n/g, "")
    .replace(/: [A-Za-z0-9_<>{}\[\]| ,]+(?=[=),;])/g, "")
    .replace(/\)\s*:\s*[A-Za-z0-9_<>{}\[\]| ,]+/g, ")")
    .replace(/ as [A-Za-z0-9_<>{}\[\]| ,]+/g, "")
    .replace(/<([A-Za-z0-9_<>{}\[\]| ,]+)>/g, "");
}
