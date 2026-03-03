import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { Validator } from "../utils/Validator";
import { evaluate, format } from "mathjs";
interface CalcOptions {
  precision?: string;
}
export class CalcCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "calc",
    description: "Evaluate a mathematical expression with full math support",
    usage: "volt calc <expression> [options]",
    examples: [
      `volt calc "2 + 2"`,
      `volt calc "sqrt(144) * pi"`,
      `volt calc "sin(45 deg)"`,
      `volt calc "(3^4 + 100) / 7" --precision 6`,
    ],
  };
  constructor(program: Command) {
    super(program);
  }
  private evaluateExpression(expression: string): unknown {
    try {
      const result = evaluate(expression);
      return result;
    } catch {
      throw new Error(
        `Invalid expression: "${expression}". Check your syntax.`,
      );
    }
  }
  private formatResult(result: unknown, precision: number): string {
    if (typeof result === "number") {
      const formatted = format(result, {
        precision: precision,
        notation: "auto",
      });
      return formatted;
    }
    return String(result);
  }
  private isSmallEnoughForBinaryDisplay(num: number): boolean {
    return num < 1e9;
  }
  private displayNumberDetails(result: number): void {
    Logger.divider();
    Logger.label("Type:", "Number");
    const isInteger = Number.isInteger(result);
    Logger.label("Is integer:", isInteger ? "Yes" : "No");
    if (isInteger && result > 0 && result < 1e15) {
      const isEven = result % 2 === 0;
      Logger.label("Is even:", isEven ? "Yes" : "No");
      if (this.isSmallEnoughForBinaryDisplay(result)) {
        const binaryString = "0b" + result.toString(2);
        Logger.label("Binary:", binaryString);
        const hexString = "0x" + result.toString(16).toUpperCase();
        Logger.label("Hex:", hexString);
      } else {
        Logger.label("Binary:", "(too large)");
        Logger.label("Hex:", "(too large)");
      }
    }
  }
  register(): void {
    this.program
      .command("calc <expression>")
      .description(chalk.yellow(this.meta.description))
      .option(
        "-p, --precision <n>",
        "Number of significant digits in result",
        "10",
      )
      .action((expression: string, options: CalcOptions) => {
        this.safeExecute(async () => {
          Validator.isNonEmpty(expression, "Expression");
          const precision = parseInt(options.precision || "10", 10);
          Logger.blank();
          Logger.title("🧮 VOLT Calculator");
          Logger.label("Expression:", chalk.cyan(expression));
          const result = this.evaluateExpression(expression);
          const formatted = this.formatResult(result, precision);
          Logger.divider();
          console.log(
            `\n  ${chalk.dim("Result:")}  ${chalk.bold.green(formatted)}\n`,
          );
          if (typeof result === "number" && isFinite(result)) {
            this.displayNumberDetails(result);
          }
          Logger.blank();
          Logger.success("Calculation complete.");
          Logger.blank();
        });
      });
  }
}
