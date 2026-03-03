import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { ApiClient, Joke } from "../utils/ApiClient";
interface JokeOptions {
  category?: string;
}
export class JokeCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "joke",
    description: "Fetch a random joke from JokeAPI",
    usage: "volt joke [options]",
    examples: [
      "volt joke",
      "volt joke --category Programming",
      "volt joke --category Pun",
      "volt joke --category Misc",
    ],
  };
  private api: ApiClient;
  constructor(program: Command) {
    super(program);
    this.api = ApiClient.getInstance();
  }
  private displayHeader(): void {
    console.log(
      chalk.bold.cyan("  ╔════════════════════════════════════════╗"),
    );
    console.log(
      chalk.bold.cyan("  ║") +
        chalk.bold.white("  😂  JOKE TIME  ") +
        chalk.bold.cyan("                          ║"),
    );
    console.log(
      chalk.bold.cyan("  ╚════════════════════════════════════════╝"),
    );
  }
  private displayTwoPartJoke(joke: Joke): void {
    console.log(`  ${chalk.bold.white(joke.setup)}`);
    Logger.blank();
    console.log(`  ${chalk.italic.yellow(joke.delivery)} 😄`);
  }
  private displaySingleJoke(joke: Joke): void {
    console.log(`  ${chalk.white(joke.joke)}`);
  }
  private displayJokeInfo(joke: Joke): void {
    Logger.divider();
    Logger.label("Category:", joke.category);
    const typeLabel = joke.type === "twopart" ? "Setup / Punchline" : "Single";
    Logger.label("Type:", typeLabel);
  }
  register(): void {
    this.program
      .command("joke")
      .description(chalk.yellow(this.meta.description))
      .option(
        "-c, --category <cat>",
        "Category: Any, Misc, Programming, Pun, Spooky, Christmas",
        "Any",
      )
      .action((options: JokeOptions) => {
        this.safeExecute(async () => {
          const category = options.category || "Any";
          console.log(chalk.dim(`\n  Fetching a ${category} joke...`));
          const joke = await this.api.getJoke(category);
          Logger.blank();
          this.displayHeader();
          Logger.blank();
          if (joke.type === "twopart" && joke.setup && joke.delivery) {
            this.displayTwoPartJoke(joke);
          } else if (joke.joke) {
            this.displaySingleJoke(joke);
          }
          Logger.blank();
          this.displayJokeInfo(joke);
          Logger.blank();
          Logger.success("Joke fetched from JokeAPI.");
          Logger.blank();
        });
      });
  }
}
