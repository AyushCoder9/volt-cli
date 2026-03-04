import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
interface TimeOptions {
  format?: string;
  utc?: boolean;
}
export class TimeCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "time",
    description: "Display current time and date in any timezone",
    usage: "volt time [timezone] [options]",
    examples: [
      "volt time",
      "volt time ist",
      "volt time Tokyo",
      "volt time America/New_York",
      "volt time --utc",
    ],
  };
  private timezonePresets: Record<string, string> = {
    ist: "Asia/Kolkata",
    india: "Asia/Kolkata",
    utc: "UTC",
    gmt: "Etc/GMT",
    est: "America/New_York",
    pst: "America/Los_Angeles",
    cst: "America/Chicago",
    london: "Europe/London",
    uk: "Europe/London",
    paris: "Europe/Paris",
    berlin: "Europe/Berlin",
    tokyo: "Asia/Tokyo",
    japan: "Asia/Tokyo",
    sydney: "Australia/Sydney",
    dubai: "Asia/Dubai",
    singapore: "Asia/Singapore",
  };
  private worldClocks = [
    { label: "🇮🇳 India (IST)", timezone: "Asia/Kolkata" },
    { label: "🇬🇧 London (GMT)", timezone: "Europe/London" },
    { label: "🇺🇸 New York (EST)", timezone: "America/New_York" },
    { label: "🇯🇵 Tokyo (JST)", timezone: "Asia/Tokyo" },
  ];
  constructor(program: Command) {
    super(program);
  }
  private resolveTimezone(input: string): string {
    const lowered = input.toLowerCase();
    const preset = this.timezonePresets[lowered];
    if (preset) {
      return preset;
    }
    return input;
  }
  private validateTimezone(timezone: string): void {
    try {
      new Intl.DateTimeFormat("en", { timeZone: timezone });
    } catch {
      throw new Error(
        `Unknown timezone: "${timezone}". Try formats like "America/New_York", "Asia/Kolkata", or shortcuts like "ist", "tokyo".`,
      );
    }
  }
  private getLocalTimezone(): string {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return resolved;
  }
  private formatTime(date: Date, timezone: string): string {
    const timeString = date.toLocaleTimeString("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    return timeString;
  }
  private formatDate(date: Date, timezone: string): string {
    const dateString = date.toLocaleDateString("en-US", {
      timeZone: timezone,
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return dateString;
  }
  private displayClock(date: Date, timezone: string): void {
    const timeStr = this.formatTime(date, timezone);
    const dateStr = this.formatDate(date, timezone);
    console.log(`\n  ${chalk.bold.cyan("┌──────────────────────────────┐")}`);
    console.log(
      `  ${chalk.bold.cyan("│")} ${chalk.bold.white(timeStr.padEnd(28))}${chalk.bold.cyan("│")}`,
    );
    console.log(
      `  ${chalk.bold.cyan("│")} ${chalk.yellow(dateStr.padEnd(28))}${chalk.bold.cyan("│")}`,
    );
    console.log(`  ${chalk.bold.cyan("└──────────────────────────────┘")}`);
  }
  private getDayOfYear(date: Date): number {
    const startOfYear = new Date(date.getFullYear(), 0, 0);
    const diff = date.getTime() - startOfYear.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.ceil(diff / oneDay);
    return dayOfYear;
  }
  private getWeekNumber(date: Date): number {
    const startOfYear = new Date(date.getFullYear(), 0, 1);
    const diff = date.getTime() - startOfYear.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const daysSinceStart = diff / oneDay;
    const weekNumber = Math.ceil((daysSinceStart + 1) / 7);
    return weekNumber;
  }
  private displayDateDetails(date: Date): void {
    const dayOfYear = this.getDayOfYear(date);
    const weekNumber = this.getWeekNumber(date);
    const unixTimestamp = Math.floor(date.getTime() / 1000);
    const isoString = date.toISOString();
    Logger.label("Day of year:", dayOfYear.toString());
    Logger.label("Week number:", weekNumber.toString());
    Logger.label("Unix timestamp:", unixTimestamp.toString());
    Logger.label("ISO 8601:", isoString);
  }
  private displayWorldClocks(date: Date): void {
    Logger.title("🌍 World Clocks");
    for (const clock of this.worldClocks) {
      const timeStr = this.formatTime(date, clock.timezone);
      Logger.label(clock.label, timeStr);
    }
  }
  register(): void {
    this.program
      .command("time [timezone]")
      .description(chalk.yellow(this.meta.description))
      .option("--utc", "Show time in UTC")
      .option("-f, --format <fmt>", "Format hint: 12h or 24h", "12h")
      .action((timezone: string | undefined, options: TimeOptions) => {
        this.safeExecute(async () => {
          const now = new Date();
          let resolvedTimezone: string;
          let timezoneLabel: string;
          if (options.utc) {
            resolvedTimezone = "UTC";
            timezoneLabel = "UTC";
          } else if (timezone) {
            resolvedTimezone = this.resolveTimezone(timezone);
            this.validateTimezone(resolvedTimezone);
            timezoneLabel = resolvedTimezone;
          } else {
            resolvedTimezone = this.getLocalTimezone();
            timezoneLabel = "Local";
          }
          Logger.blank();
          Logger.title("🕐 VOLT Time & Date");
          Logger.label("Timezone:", timezoneLabel);
          this.displayClock(now, resolvedTimezone);
          Logger.blank();
          this.displayDateDetails(now);
          Logger.blank();
          this.displayWorldClocks(now);
          Logger.blank();
          Logger.success("Time data retrieved from system clock.");
          Logger.blank();
        });
      });
  }
}
