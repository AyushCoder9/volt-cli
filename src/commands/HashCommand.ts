import { Command } from "commander";
import chalk from "chalk";
import * as crypto from "crypto";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { Validator } from "../utils/Validator";
interface HashOptions {
  algo?: string;
  all?: boolean;
  compare?: string;
}
export class HashCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "hash",
    description: "Generate cryptographic hash(es) of any text string",
    usage: "volt hash <text> [options]",
    examples: [
      `volt hash "hello world"`,
      `volt hash "password123" --algo sha512`,
      `volt hash "data" --all`,
      `volt hash "check me" --compare 5d41402abc4b2a76b9719d911017c592`,
    ],
  };
  private supportedAlgorithms: string[] = ["md5", "sha1", "sha256", "sha512"];
  constructor(program: Command) {
    super(program);
  }
  private computeHash(text: string, algorithm: string): string {
    const hash = crypto
      .createHash(algorithm)
      .update(text, "utf8")
      .digest("hex");
    return hash;
  }
  private getAlgorithmsToUse(options: HashOptions): string[] {
    if (options.all) {
      return this.supportedAlgorithms;
    }
    const algo = options.algo || "sha256";
    return [algo];
  }
  private displayHash(algorithm: string, hash: string): void {
    console.log(`\n  ${chalk.bold.yellow(algorithm.toUpperCase().padEnd(10))}`);
    console.log(`  ${chalk.cyan(hash)}`);
  }
  private displayComparison(computedHash: string, expectedHash: string): void {
    const match = computedHash === expectedHash.trim().toLowerCase();
    Logger.blank();
    if (match) {
      Logger.success("Hash MATCHES the comparison value ✔");
    } else {
      Logger.error("Hash does NOT match the comparison value ✖");
      Logger.label("Expected:", expectedHash);
      Logger.label("Got:", computedHash);
    }
  }
  private truncateInput(text: string): string {
    const maxLength = 40;
    if (text.length > maxLength) {
      return text.slice(0, maxLength) + "...";
    }
    return text;
  }
  register(): void {
    this.program
      .command("hash <text>")
      .description(chalk.yellow(this.meta.description))
      .option(
        "-a, --algo <algo>",
        "Hash algorithm: md5, sha1, sha256, sha512",
        "sha256",
      )
      .option("--all", "Show all supported hash algorithms at once")
      .option("--compare <hash>", "Compare result against a known hash")
      .action((text: string, options: HashOptions) => {
        this.safeExecute(async () => {
          Validator.isNonEmpty(text, "Input text");
          const algorithms = this.getAlgorithmsToUse(options);
          if (!options.all) {
            Validator.isValidHashAlgo(algorithms[0]);
          }
          Logger.blank();
          Logger.title("🔐 VOLT Hash Generator");
          Logger.label("Input:", `"${this.truncateInput(text)}"`);
          Logger.label("Input length:", `${text.length} characters`);
          Logger.divider();
          for (const algo of algorithms) {
            const hash = this.computeHash(text, algo);
            this.displayHash(algo, hash);
            if (options.compare && !options.all) {
              this.displayComparison(hash, options.compare);
            }
          }
          Logger.blank();
          Logger.success("Hashing complete using crypto module.");
          Logger.blank();
        });
      });
  }
}
