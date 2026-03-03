import { Command } from "commander";
import { BaseCommand } from "../commands/BaseCommand";
import { Logger } from "../utils/Logger";
import chalk from "chalk";
export class CommandRegistry {
  private registry: Map<string, BaseCommand> = new Map();
  private program: Command;
  constructor(program: Command) {
    this.program = program;
  }
  
  register(command: BaseCommand): this {
    command.register();
    this.registry.set(command.meta.name, command);
    return this;
  }
  
  registerAll(commands: BaseCommand[]): this {
    commands.forEach((cmd) => this.register(cmd));
    return this;
  }
  
  get(name: string): BaseCommand | undefined {
    return this.registry.get(name);
  }
  
  printHelp(): void {
    Logger.blank();
    Logger.banner();
    console.log(chalk.bold.white("  Usage:"));
    console.log(
      `    ${chalk.cyan("volt")} ${chalk.yellow("<command>")} ${chalk.dim("[arguments] [options]")}`,
    );
    Logger.blank();
    console.log(chalk.bold.white("  Commands:"));
    Logger.blank();
    this.registry.forEach((cmd) => {
      console.log(
        `    ${chalk.bold.cyan(cmd.meta.name.padEnd(14))} ${chalk.white(cmd.meta.description)}`,
      );
      if (cmd.meta.examples.length > 0) {
        console.log(
          `    ${" ".repeat(14)} ${chalk.dim("e.g.")} ${chalk.dim(cmd.meta.examples[0])}`,
        );
      }
      console.log();
    });
    console.log(chalk.bold.white("  Global Options:"));
    console.log(`    ${chalk.cyan("-h, --help")}          Show help`);
    console.log(`    ${chalk.cyan("-V, --version")}       Show version`);
    Logger.blank();
    console.log(
      chalk.dim("  Tip: Run") +
        chalk.cyan(" volt <command> --help") +
        chalk.dim(" to see detailed help for any command."),
    );
    Logger.blank();
  }
  get size(): number {
    return this.registry.size;
  }
}
