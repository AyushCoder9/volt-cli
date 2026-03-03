import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { Validator } from "../utils/Validator";
interface EncodeOptions {
  decode?: boolean;
  url?: boolean;
  hex?: boolean;
}
export class EncodeCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "encode",
    description: "Encode or decode text using Base64, URL, or Hex encoding",
    usage: "volt encode <text> [options]",
    examples: [
      `volt encode "Hello, World!"`,
      `volt encode "SGVsbG8sIFdvcmxkIQ==" --decode`,
      `volt encode "https://example.com?foo=bar&baz=1" --url`,
      `volt encode "secret" --hex`,
    ],
  };
  constructor(program: Command) {
    super(program);
  }
  private getFormatName(options: EncodeOptions): string {
    if (options.url) {
      return "URL";
    }
    if (options.hex) {
      return "HEX";
    }
    return "Base64";
  }
  private processUrl(text: string, shouldDecode: boolean): string {
    if (shouldDecode) {
      return decodeURIComponent(text);
    }
    return encodeURIComponent(text);
  }
  private processHex(text: string, shouldDecode: boolean): string {
    if (shouldDecode) {
      const cleanHex = text.replace(/\s+/g, "");
      const isValidHex = /^[0-9a-fA-F]+$/.test(cleanHex);
      if (!isValidHex) {
        throw new Error("Input is not valid hexadecimal.");
      }
      const decoded = Buffer.from(cleanHex, "hex").toString("utf8");
      return decoded;
    }
    const encoded = Buffer.from(text, "utf8").toString("hex");
    return encoded;
  }
  private processBase64(text: string, shouldDecode: boolean): string {
    if (shouldDecode) {
      const buffer = Buffer.from(text, "base64");
      const decoded = buffer.toString("utf8");
      return decoded;
    }
    const encoded = Buffer.from(text, "utf8").toString("base64");
    return encoded;
  }
  private processText(text: string, options: EncodeOptions): string {
    const shouldDecode = options.decode || false;
    if (options.url) {
      return this.processUrl(text, shouldDecode);
    }
    if (options.hex) {
      return this.processHex(text, shouldDecode);
    }
    return this.processBase64(text, shouldDecode);
  }
  private truncateForDisplay(text: string): string {
    const maxLength = 50;
    if (text.length > maxLength) {
      return text.slice(0, maxLength) + "...";
    }
    return text;
  }
  register(): void {
    this.program
      .command("encode <text>")
      .description(chalk.yellow(this.meta.description))
      .option("-d, --decode", "Decode instead of encode")
      .option("-u, --url", "Use URL encoding (percent-encoding)")
      .option("-x, --hex", "Use Hex encoding")
      .action((text: string, options: EncodeOptions) => {
        this.safeExecute(async () => {
          Validator.isNonEmpty(text, "Input text");
          const formatName = this.getFormatName(options);
          const modeName = options.decode ? "DECODE" : "ENCODE";
          Logger.blank();
          Logger.title("🔄 VOLT Encoder / Decoder");
          Logger.label("Mode:", modeName);
          Logger.label("Format:", formatName);
          Logger.label("Input:", `"${this.truncateForDisplay(text)}"`);
          Logger.divider();
          const result = this.processText(text, options);
          console.log(`\n  ${chalk.dim("Result:")}`);
          console.log(`  ${chalk.bold.green(result)}`);
          Logger.blank();
          Logger.label("Output length:", `${result.length} characters`);
          Logger.blank();
          Logger.success("Encoding/decoding complete.");
          Logger.blank();
        });
      });
  }
}
