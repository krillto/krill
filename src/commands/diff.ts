import { join } from "node:path";
import chalk from "chalk";
import { Command } from "commander";

import { requireConfig, resolveConnectorsDir } from "../lib/config.js";
import { summarizeConnectorChanges } from "../lib/connector.js";
import { getRegistryConnectorDir } from "../lib/registry.js";
import { BRAND } from "../lib/utils.js";

export function createDiffCommand(): Command {
  return new Command("diff")
    .description("Compare a local connector to the bundled registry version")
    .argument("<connector>", "Connector name")
    .action(async (connectorName: string) => {
      const loaded = await requireConfig();
      const connectorsDir = resolveConnectorsDir(loaded.rootDir, loaded.config);
      const localDir = join(connectorsDir, connectorName);
      const registryDir = await getRegistryConnectorDir(connectorName);
      const changes = await summarizeConnectorChanges(localDir, registryDir, loaded.config.typescript);

      console.log(`${BRAND} ${chalk.green(`Comparing ${connectorName} connector...`)}`);
      console.log("");

      for (const change of changes) {
        console.log(`  ${change.file.padEnd(15)} ${chalk.gray("—")} ${change.summary}`);
      }

      console.log("");
      console.log(`  Refresh with: ${chalk.cyan(`npx @krillto/krill add ${connectorName} --yes`)}`);
    });
}
