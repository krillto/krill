import chalk from "chalk";
import { Command } from "commander";

import { initConfig } from "../lib/config.js";
import { BRAND, formatPath, withPrompts } from "../lib/utils.js";
import type { Framework } from "../types/config.js";

export function createInitCommand(): Command {
  return new Command("init")
    .description("Initialize Krill in the current workspace")
    .option("-y, --yes", "Use defaults without prompting", false)
    .action(async (options: { yes?: boolean }) => {
      const cwd = process.cwd();

      const values = options.yes
        ? {
            connectorsDir: "./connectors",
            framework: "openclaw" as Framework,
            typescript: true,
            autoGenerateSkill: true,
          }
        : await withPrompts(async ({ ask, choose, confirm }) => {
            const connectorsDir = await ask("Where should connectors be installed?", "./connectors");
            const frameworkChoice = await choose("Agent framework?", ["OpenClaw", "Claude Code", "Custom"] as const, "OpenClaw");
            const languageChoice = await choose("TypeScript or JavaScript?", ["TypeScript", "JavaScript"] as const, "TypeScript");
            const autoGenerateSkill = await confirm("Generate OpenClaw SKILL.md automatically?", true);

            const frameworkMap: Record<string, Framework> = {
              OpenClaw: "openclaw",
              "Claude Code": "claude-code",
              Custom: "custom",
            };

            return {
              connectorsDir,
              framework: frameworkMap[frameworkChoice],
              typescript: languageChoice === "TypeScript",
              autoGenerateSkill,
            };
          });

      const loaded = await initConfig(cwd, values);

      console.log(`${BRAND} ${chalk.green("Krill initialized!")}`);
      console.log(`   Config: ${chalk.cyan(formatPath(cwd, loaded.path))}`);
      console.log(`   Connectors will be installed to: ${chalk.cyan(loaded.config.connectors_dir)}`);
      console.log("");
      console.log("   Get started:");
      console.log(`   ${chalk.cyan("npx @krillto/krill add github")}`);
    });
}
