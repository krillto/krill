import chalk from "chalk";
import { Command } from "commander";

import { loadConfig } from "../lib/config.js";
import { BRAND, formatPath } from "../lib/utils.js";
import { getRegistryIndex } from "../lib/registry.js";

export function createListCommand(): Command {
  return new Command("list")
    .description("List available connectors")
    .action(async () => {
      const [index, loaded] = await Promise.all([getRegistryIndex(), loadConfig()]);
      const installed = new Set(loaded?.config.installed.map((entry) => entry.name) ?? []);

      console.log(`${BRAND} ${chalk.green("Available connectors:")}`);
      console.log("");

      const rows = [
        ["Name", "Category", "Reads", "Actions", "Triggers", "Status"],
        ...index.map((entry) => [
          entry.name,
          entry.category,
          String(entry.reads),
          String(entry.actions),
          String(entry.triggers),
          entry.status,
        ]),
      ];

      const widths = rows[0].map((_, columnIndex) => Math.max(...rows.map((row) => row[columnIndex].length)));

      rows.forEach((row, rowIndex) => {
        const line = row
          .map((value, columnIndex) => value.padEnd(widths[columnIndex] + 2))
          .join("")
          .trimEnd();

        if (rowIndex === 0) {
          console.log(chalk.bold(line));
          console.log("  " + "─".repeat(Math.max(line.length - 2, 0)));
        } else {
          const marker = installed.has(row[0]) ? chalk.green("✓") : "";
          console.log(`  ${line}${marker ? ` ${marker}` : ""}`);
        }
      });

      if (loaded) {
        console.log("");
        const installedNames = loaded.config.installed.map((entry) => `${entry.name} ${chalk.green("✓")}`).join(", ") || "none";
        console.log(`  Installed: ${installedNames}`);
        console.log(`  Config: ${chalk.cyan(formatPath(process.cwd(), loaded.path))}`);
      }

      console.log("");
      console.log(`  Run: ${chalk.cyan("npx @krillto/krill add <name>")}`);
    });
}
