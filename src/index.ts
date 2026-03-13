import chalk from "chalk";
import { Command } from "commander";

import { createAddCommand } from "./commands/add.js";
import { createDiffCommand } from "./commands/diff.js";
import { createGenerateCommand } from "./commands/generate.js";
import { createInitCommand } from "./commands/init.js";
import { createListCommand } from "./commands/list.js";
import { BRAND } from "./lib/utils.js";

const program = new Command();

program
  .name("krill")
  .description("Open-source agent connectors. Copy & own.")
  .version("0.1.0");

program.addCommand(createInitCommand());
program.addCommand(createAddCommand());
program.addCommand(createListCommand());
program.addCommand(createDiffCommand());
program.addCommand(createGenerateCommand());

program.configureHelp({
  sortSubcommands: true,
});

program.exitOverride();

try {
  await program.parseAsync(process.argv);
} catch (error) {
  const message =
    error instanceof Error && "code" in error && error.code === "commander.helpDisplayed"
      ? null
      : error instanceof Error
        ? error.message
        : String(error);

  if (message) {
    console.error(`${BRAND} ${chalk.red(message)}`);
  }

  process.exit(message ? 1 : 0);
}
