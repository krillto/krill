import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";

import { createDefaultConfig } from "./config.js";
import { installConnector, readConnectorDefinitionFromDirectory, summarizeConnectorChanges } from "./connector.js";
import { getRegistryConnectorDir, getRegistryEntry, loadConnectorDefinition } from "./registry.js";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((path) => rm(path, { recursive: true, force: true })));
});

describe("connector operations", () => {
  it("copies connector files and generates a connector-local skill", async () => {
    const root = await mkdtemp(join(tmpdir(), "krill-connector-"));
    tempDirs.push(root);

    const registryDir = await getRegistryConnectorDir("github");
    const definition = await loadConnectorDefinition("github");
    const registryEntry = await getRegistryEntry("github");

    await installConnector({
      connectorName: "github",
      registryDir,
      targetDir: join(root, "connectors", "github"),
      config: createDefaultConfig(),
      definition,
      registryEntry: registryEntry!,
    });

    const skill = await readFile(join(root, "connectors", "github", "SKILL.md"), "utf8");
    expect(skill).toContain("## GitHub `github`");
    expect(skill).toContain("Risk: critical");
  });

  it("loads installed connector definitions from the workspace", async () => {
    const root = await mkdtemp(join(tmpdir(), "krill-connector-"));
    tempDirs.push(root);

    const targetDir = join(root, "github");
    await cp(new URL("../../registry/github/", import.meta.url), targetDir, { recursive: true });
    await writeFile(
      join(targetDir, "config.yaml"),
      [
        "name: github",
        "display_name: GitHub",
        "description: Customized local connector",
        'version: "0.1.0"',
        "base_url: https://example.local/github",
        "auth:",
        "  type: oauth2",
      ].join("\n"),
      "utf8",
    );

    const definition = await readConnectorDefinitionFromDirectory(targetDir);
    expect(definition.config.description).toBe("Customized local connector");
    expect(definition.config.base_url).toBe("https://example.local/github");
  });

  it("summarizes upstream yaml changes", async () => {
    const root = await mkdtemp(join(tmpdir(), "krill-connector-"));
    tempDirs.push(root);

    const localDir = join(root, "gmail");
    await cp(new URL("../../registry/gmail/", import.meta.url), localDir, { recursive: true });
    await writeFile(
      join(localDir, "reads.yaml"),
      [
        "inbox_messages:",
        '  description: "List inbox messages"',
        "  method: GET",
        "  path: /users/me/messages",
      ].join("\n"),
      "utf8",
    );

    const registryDir = await getRegistryConnectorDir("gmail");
    const changes = await summarizeConnectorChanges(localDir, registryDir);
    const reads = changes.find((entry) => entry.file === "reads.yaml");

    expect(reads?.summary).toContain("new reads added upstream");
  });
});
