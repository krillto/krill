import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";

import { requireConfig, resolveConnectorsDir, writeConfig } from "../lib/config.js";
import { connectorExists, installConnector } from "../lib/connector.js";
import { getRegistryConnectorDir, getRegistryEntry, loadConnectorDefinition, suggestConnectorName } from "../lib/registry.js";
import { BRAND, formatPath, withPrompts } from "../lib/utils.js";

export function createAddCommand(): Command {
  return new Command("add")
    .description("Add one or more connectors to the current workspace")
    .argument("<connector...>", "Connector names")
    .option("-y, --yes", "Overwrite existing connectors without prompting", false)
    .action(async (connectorNames: string[], options: { yes?: boolean }) => {
      const loaded = await requireConfig();
      const connectorsDir = resolveConnectorsDir(loaded.rootDir, loaded.config);
      await mkdir(connectorsDir, { recursive: true });

      for (const connectorName of connectorNames) {
        const registryEntry = await getRegistryEntry(connectorName);
        if (!registryEntry) {
          const suggestion = await suggestConnectorName(connectorName);
          throw new Error(
            suggestion
              ? `Connector '${connectorName}' not found. Did you mean '${suggestion}'?`
              : `Connector '${connectorName}' not found.`,
          );
        }

        const spinner = ora(`${BRAND} Adding ${connectorName} connector...`).start();
        const registryDir = await getRegistryConnectorDir(connectorName);
        const definition = await loadConnectorDefinition(connectorName);
        const targetDir = join(connectorsDir, connectorName);

        let shouldInstall = true;
        if (await connectorExists(targetDir) && !options.yes) {
          spinner.stop();
          shouldInstall = await withPrompts(({ confirm }) =>
            confirm(`Connector '${connectorName}' already exists. Overwrite it?`, false),
          );
          spinner.start(`${BRAND} Adding ${connectorName} connector...`);
        }

        if (!shouldInstall) {
          spinner.warn(`${connectorName} skipped.`);
          continue;
        }

        const result = await installConnector({
          connectorName,
          registryDir,
          targetDir,
          config: loaded.config,
          definition,
          registryEntry,
        });

        const installedIndex = loaded.config.installed.findIndex((item) => item.name === connectorName);
        const installedRecord = {
          name: connectorName,
          version: registryEntry.version,
          installed_at: new Date().toISOString(),
        };

        if (installedIndex >= 0) {
          loaded.config.installed[installedIndex] = installedRecord;
        } else {
          loaded.config.installed.push(installedRecord);
        }

        await writeConfig(loaded.path, loaded.config);
        spinner.succeed(`${connectorName} connector installed.`);
        console.log("");

        result.installedFiles.forEach((file) => {
          console.log(`  ${chalk.green("✓")} ${formatPath(loaded.rootDir, file)}`);
        });

        console.log("");
        console.log(`  Done! ${registryEntry.displayName} connector installed.`);
        console.log(
          `  Reads: ${registryEntry.reads} | Actions: ${registryEntry.actions} | Triggers: ${registryEntry.triggers}`,
        );
        console.log("");
        console.log(
          `  Next: review ${chalk.cyan(formatPath(loaded.rootDir, join(targetDir, "config.yaml")))} and add your credentials.`,
        );
        console.log("");
      }
    });
}
