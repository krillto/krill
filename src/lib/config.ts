import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import type { Framework, KrillConfig } from "../types/config.js";
import { exists } from "./utils.js";

export interface LoadedConfig {
  path: string;
  rootDir: string;
  config: KrillConfig;
}

export const DEFAULT_SCHEMA_URL = "https://krill.to/schema.json";

export function createDefaultConfig(overrides?: Partial<KrillConfig>): KrillConfig {
  return {
    $schema: DEFAULT_SCHEMA_URL,
    connectors_dir: "./connectors",
    framework: "openclaw",
    typescript: true,
    auto_generate_skill: true,
    installed: [],
    ...overrides,
  };
}

export async function findConfigPath(startDir = process.cwd()): Promise<string | null> {
  let current = resolve(startDir);

  while (true) {
    const candidate = join(current, "krill.json");
    if (await exists(candidate)) {
      return candidate;
    }

    const parent = dirname(current);
    if (parent === current) {
      return null;
    }

    current = parent;
  }
}

export async function loadConfig(startDir = process.cwd()): Promise<LoadedConfig | null> {
  const path = await findConfigPath(startDir);
  if (!path) {
    return null;
  }

  const raw = await readFile(path, "utf8");
  const config = JSON.parse(raw) as KrillConfig;

  return {
    path,
    rootDir: dirname(path),
    config,
  };
}

export async function requireConfig(startDir = process.cwd()): Promise<LoadedConfig> {
  const loaded = await loadConfig(startDir);
  if (!loaded) {
    throw new Error("No krill.json found. Run `krill init` first.");
  }

  return loaded;
}

export async function writeConfig(path: string, config: KrillConfig): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(config, null, 2)}\n`, "utf8");
}

export async function initConfig(targetDir: string, options: {
  connectorsDir: string;
  framework: Framework;
  typescript: boolean;
  autoGenerateSkill: boolean;
}): Promise<LoadedConfig> {
  const path = join(resolve(targetDir), "krill.json");
  const config = createDefaultConfig({
    connectors_dir: options.connectorsDir,
    framework: options.framework,
    typescript: options.typescript,
    auto_generate_skill: options.autoGenerateSkill,
  });

  await writeConfig(path, config);

  return {
    path,
    rootDir: dirname(path),
    config,
  };
}

export function resolveConnectorsDir(rootDir: string, config: KrillConfig): string {
  return resolve(rootDir, config.connectors_dir);
}
