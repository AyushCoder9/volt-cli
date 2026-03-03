import chalk from "chalk";
export enum LogLevel {
  INFO = "INFO",
  SUCCESS = "SUCCESS",
  WARNING = "WARNING",
  ERROR = "ERROR",
  DEBUG = "DEBUG",
}
export class Logger {
  private static formatTimestamp(): string {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    return timeString;
  }
  static info(message: string): void {
    console.log(chalk.cyan(`  ℹ  ${message}`));
  }
  static success(message: string): void {
    console.log(chalk.green(`  ✔  ${message}`));
  }
  static warning(message: string): void {
    console.log(chalk.yellow(`  ⚠  ${message}`));
  }
  static error(message: string): void {
    console.log(chalk.red(`  ✖  ${message}`));
  }
  static label(label: string, value: string): void {
    const paddedLabel = label.padEnd(22);
    console.log(`  ${chalk.bold.magenta(paddedLabel)} ${chalk.white(value)}`);
  }
  static title(title: string): void {
    console.log();
    console.log(chalk.bold.cyan(`  ══════════════════════════════════════`));
    console.log(chalk.bold.white(`  ${title}`));
    console.log(chalk.bold.cyan(`  ══════════════════════════════════════`));
    console.log();
  }
  static divider(): void {
    console.log(chalk.dim(`  ──────────────────────────────────────`));
  }
  static blank(): void {
    console.log();
  }
  static json(data: Record<string, unknown>): void {
    const entries = Object.entries(data);
    for (const [key, value] of entries) {
      const displayKey = key
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
      const displayValue = String(value ?? "N/A");
      Logger.label(displayKey + ":", displayValue);
    }
  }
  static banner(): void {
    const bannerText = `
  ┌─────────────────────────────────────────────┐
  │                                             │
  │  ██╗   ██╗ ██████╗ ██╗  ████████╗          │
  │  ██║   ██║██╔═══██╗██║  ╚══██╔══╝          │
  │  ██║   ██║██║   ██║██║     ██║             │
  │  ╚██╗ ██╔╝██║   ██║██║     ██║             │
  │   ╚████╔╝ ╚██████╔╝███████╗██║             │
  │    ╚═══╝   ╚═════╝ ╚══════╝╚═╝             │
  │                                             │
  │  Versatile Operations & Lookup Terminal     │
  │                    v1.0.0                   │
  └─────────────────────────────────────────────┘`;
    console.log(chalk.bold.magenta(bannerText));
    console.log();
  }
}
