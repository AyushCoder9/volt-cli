import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { ApiClient, Quote } from "../utils/ApiClient";
interface QuoteOptions {
  tag?: string;
}
export class QuoteCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "quote",
    description: "Fetch a random inspirational quote from the Quotable API",
    usage: "volt quote [options]",
    examples: [
      "volt quote",
      "volt quote --tag technology",
      "volt quote --tag wisdom",
      "volt quote --tag motivational",
    ],
  };
  private api: ApiClient;
  private boxWidth = 60;
  constructor(program: Command) {
    super(program);
    this.api = ApiClient.getInstance();
  }
  private wrapText(text: string, maxLineWidth: number): string[] {
    const words = text.split(" ");
    const lines: string[] = [];
    let currentLine = "";
    for (const word of words) {
      const wouldBeTooLong = (currentLine + word).length > maxLineWidth;
      if (wouldBeTooLong && currentLine.length > 0) {
        lines.push(currentLine.trim());
        currentLine = word + " ";
      } else {
        currentLine = currentLine + word + " ";
      }
    }
    if (currentLine.trim().length > 0) {
      lines.push(currentLine.trim());
    }
    return lines;
  }
  private displayQuoteBox(quote: Quote): void {
    const border = "─".repeat(this.boxWidth);
    const maxTextWidth = this.boxWidth - 4;
    console.log(`  ${chalk.magenta("┌" + border + "┐")}`);
    console.log(
      `  ${chalk.magenta("│")}${" ".repeat(this.boxWidth)}${chalk.magenta("│")}`,
    );
    const wrappedLines = this.wrapText(quote.content, maxTextWidth);
    for (const line of wrappedLines) {
      const paddedLine = line.padEnd(this.boxWidth - 2);
      console.log(
        `  ${chalk.magenta("│")} ${chalk.bold.white(paddedLine)} ${chalk.magenta("│")}`,
      );
    }
    console.log(
      `  ${chalk.magenta("│")}${" ".repeat(this.boxWidth)}${chalk.magenta("│")}`,
    );
    const authorText = `— ${quote.author}`;
    const paddedAuthor = authorText.padEnd(this.boxWidth - 2);
    console.log(
      `  ${chalk.magenta("│")} ${chalk.italic.yellow(paddedAuthor)} ${chalk.magenta("│")}`,
    );
    console.log(
      `  ${chalk.magenta("│")}${" ".repeat(this.boxWidth)}${chalk.magenta("│")}`,
    );
    console.log(`  ${chalk.magenta("└" + border + "┘")}`);
  }
  private displayTags(tags: string[]): void {
    if (tags.length === 0) {
      return;
    }
    const formattedTags = tags.map((tag) => chalk.cyan(`#${tag}`));
    const tagsString = formattedTags.join("  ");
    Logger.label("Tags:", tagsString);
  }
  register(): void {
    this.program
      .command("quote")
      .description(chalk.yellow(this.meta.description))
      .option(
        "-t, --tag <tag>",
        "Filter by tag (e.g. technology, wisdom, humor)",
      )
      .action((options: QuoteOptions) => {
        this.safeExecute(async () => {
          const tag = options.tag;
          const fetchMessage = tag
            ? `Fetching quote [tag: ${tag}]...`
            : "Fetching quote...";
          console.log(chalk.dim(`\n  ${fetchMessage}`));
          const quote = await this.api.getQuote(tag);
          Logger.blank();
          this.displayQuoteBox(quote);
          Logger.blank();
          this.displayTags(quote.tags);
          Logger.label("Quote length:", `${quote.length} characters`);
          Logger.blank();
          Logger.success("Quote fetched from Quotable API.");
          Logger.blank();
        });
      });
  }
}
