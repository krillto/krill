import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";

import { createDefaultConfig, findConfigPath, loadConfig, resolveConnectorsDir } from "./config.js";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((path) => rm(path, { recursive: true, force: true })));
});

describe("config helpers", () => {
  it("finds the nearest krill.json in parent directories", async () => {
    const root = await mkdtemp(join(tmpdir(), "krill-config-"));
    tempDirs.push(root);

    const nested = join(root, "apps", "agent");
    await mkdir(nested, { recursive: true });
    await writeFile(join(root, "krill.json"), `${JSON.stringify(createDefaultConfig(), null, 2)}\n`, "utf8");

    const path = await findConfigPath(nested);
    expect(path).toBe(join(root, "krill.json"));
  });

  it("loads config and resolves the connectors directory", async () => {
    const root = await mkdtemp(join(tmpdir(), "krill-config-"));
    tempDirs.push(root);

    const config = createDefaultConfig({
      connectors_dir: "./custom-connectors",
      typescript: false,
    });

    await writeFile(join(root, "krill.json"), `${JSON.stringify(config, null, 2)}\n`, "utf8");

    const loaded = await loadConfig(root);
    expect(loaded?.config.typescript).toBe(false);
    expect(resolveConnectorsDir(root, loaded!.config)).toBe(join(root, "custom-connectors"));
  });
});
