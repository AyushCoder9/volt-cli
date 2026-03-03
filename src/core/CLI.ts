import { Command } from "commander";
import chalk from "chalk";
import { CommandRegistry } from "./CommandRegistry";
import { Logger } from "../utils/Logger";
import { GreetCommand } from "../commands/GreetCommand";
import { FileInfoCommand } from "../commands/FileInfoCommand";
import { GitHubCommand } from "../commands/GitHubCommand";
import { WeatherCommand } from "../commands/WeatherCommand";
import { QuoteCommand } from "../commands/QuoteCommand";
import { JokeCommand } from "../commands/JokeCommand";
import { CalcCommand } from "../commands/CalcCommand";
import { HashCommand } from "../commands/HashCommand";
import { EncodeCommand } from "../commands/EncodeCommand";
import { TimeCommand } from "../commands/TimeCommand";
import { CountdownCommand } from "../commands/CountdownCommand";
export class CLI {
  private program: Command;
  private registry: CommandRegistry;
  private static readonly VERSION = "1.0.0";
  private static readonly APP_NAME = "VOLT";
  private static readonly APP_TAGLINE =
    "Versatile Operations & Lookup Terminal";
  constructor() {
    this.program = new Command();
    this.registry = new CommandRegistry(this.program);
    this.configure();
    this.registerCommands();
  }
  private configure(): void {
    const versionString = this.buildVersionString();
    const headerText = `\n  ${CLI.APP_NAME} v${CLI.VERSION} — ${CLI.APP_TAGLINE}\n`;
    this.program
      .name("volt")
      .description(chalk.bold(`${CLI.APP_NAME} — ${CLI.APP_TAGLINE}`))
      .version(versionString, "-V, --version", "Display version information")
      .helpOption("-h, --help", "Display help for command")
      .addHelpText("beforeAll", chalk.bold.magenta(headerText));
  }
  private buildVersionString(): string {
    const pkg = require("../../package.json");
    const appLine = `  ${chalk.bold.magenta(CLI.APP_NAME)} — ${CLI.APP_TAGLINE}`;
    const versionLine = `  Version: ${chalk.bold.cyan(pkg.version)}`;
    const nodeLine = `  Node:    ${chalk.dim(process.version)}`;
    const osLine = `  OS:      ${chalk.dim(process.platform)}`;
    const output = `\n${appLine}\n${versionLine}\n${nodeLine}\n${osLine}\n`;
    return output;
  }
  private registerCommands(): void {
    const commands = [
      new GreetCommand(this.program),
      new FileInfoCommand(this.program),
      new GitHubCommand(this.program),
      new WeatherCommand(this.program),
      new QuoteCommand(this.program),
      new JokeCommand(this.program),
      new CalcCommand(this.program),
      new HashCommand(this.program),
      new EncodeCommand(this.program),
      new TimeCommand(this.program),
      new CountdownCommand(this.program),
    ];
    this.registry.registerAll(commands);
    this.program
      .command("commands")
      .description(chalk.yellow("List all available VOLT commands"))
      .action(() => {
        this.registry.printHelp();
      });
  }
  run(argv: string[]): void {
    const hasCommand = argv.length > 2;
    if (!hasCommand) {
      Logger.banner();
      this.program.help();
      return;
    }
    this.program.parseAsync(argv).catch((err: Error) => {
      Logger.error(err.message);
      process.exit(1);
    });
  }
}
