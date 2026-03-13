import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import chalk from "chalk";
import { Command } from "commander";

import { requireConfig, resolveConnectorsDir } from "../lib/config.js";
import { readConnectorDefinitionFromDirectory } from "../lib/connector.js";
import { generateMcpConfig } from "../lib/mcp-generator.js";
import { generateWorkspaceSkillMarkdown } from "../lib/skill-generator.js";
import { BRAND, formatPath } from "../lib/utils.js";

export function createGenerateCommand(): Command {
  return new Command("generate")
    .description("Generate derived files from installed connectors")
    .option("--skill", "Generate an OpenClaw SKILL.md")
    .option("--mcp", "Generate an MCP config file")
    .action(async (options: { skill?: boolean; mcp?: boolean }) => {
      if (!options.skill && !options.mcp) {
        throw new Error("Choose one of `--skill` or `--mcp`.");
      }

      const loaded = await requireConfig();
      const connectorsDir = resolveConnectorsDir(loaded.rootDir, loaded.config);

      const connectors = await Promise.all(
        loaded.config.installed.map(async (entry) => ({
          name: entry.name,
          definition: await readConnectorDefinitionFromDirectory(join(connectorsDir, entry.name)),
          root: join(connectorsDir, entry.name),
        })),
      );

      if (options.skill) {
        const skillPath = join(loaded.rootDir, "SKILL.md");
        const content = generateWorkspaceSkillMarkdown({
          framework: loaded.config.framework,
          connectors: connectors.map(({ name, definition }) => ({ name, definition })),
        });
        await writeFile(skillPath, content, "utf8");
        console.log(`${BRAND} ${chalk.green("Generated OpenClaw skill.")}`);
        console.log(`   File: ${chalk.cyan(formatPath(process.cwd(), skillPath))}`);
      }

      if (options.mcp) {
        const mcpPath = join(loaded.rootDir, "krill.mcp.json");
        await writeFile(mcpPath, generateMcpConfig(connectors), "utf8");
        console.log(`${BRAND} ${chalk.green("Generated MCP config.")}`);
        console.log(`   File: ${chalk.cyan(formatPath(process.cwd(), mcpPath))}`);
      }
    });
}
