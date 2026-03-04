import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { Validator } from "../utils/Validator";
interface CountdownOptions {
  label?: string;
}
export class CountdownCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "countdown",
    description: "Count down the exact time remaining until any future date",
    usage: "volt countdown <YYYY-MM-DD> [options]",
    examples: [
      "volt countdown 2026-01-01",
      `volt countdown 2025-12-25 --label "Christmas"`,
      `volt countdown 2026-03-04 --label "Submission Deadline"`,
    ],
  };
  constructor(program: Command) {
    super(program);
  }
  private buildProgressBar(percent: number): string {
    const width = 30;
    const filledCount = Math.round((percent / 100) * width);
    const emptyCount = width - filledCount;
    const filledPart = "█".repeat(Math.max(0, filledCount));
    const emptyPart = "░".repeat(Math.max(0, emptyCount));
    const fullBar = filledPart + emptyPart;
    let coloredBar: string;
    if (percent < 25) {
      coloredBar = chalk.green(fullBar);
    } else if (percent < 60) {
      coloredBar = chalk.yellow(fullBar);
    } else if (percent < 85) {
      coloredBar = chalk.yellow(fullBar);
    } else {
      coloredBar = chalk.red(fullBar);
    }
    const percentLabel = Math.round(percent) + "%";
    return `${coloredBar} ${chalk.dim(percentLabel)}`;
  }
  private breakdownTime(totalMs: number) {
    const totalSeconds = Math.floor(totalMs / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalDays = Math.floor(totalHours / 24);
    const totalWeeks = Math.floor(totalDays / 7);
    const hours = totalHours % 24;
    const minutes = totalMinutes % 60;
    const seconds = totalSeconds % 60;
    return {
      days: totalDays,
      hours: hours,
      minutes: minutes,
      seconds: seconds,
      totalWeeks: totalWeeks,
      totalHours: totalHours,
      totalMinutes: totalMinutes,
      totalSeconds: totalSeconds,
    };
  }
  private calculateProgress(totalDays: number): number {
    const windowDays = 365;
    const elapsed = Math.max(0, windowDays - totalDays);
    const percent = Math.min(100, (elapsed / windowDays) * 100);
    return percent;
  }
  private formatTargetDate(date: Date): string {
    const formatted = date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return formatted;
  }
  private displayTimeRemaining(
    breakdown: ReturnType<typeof this.breakdownTime>,
  ): void {
    console.log(`\n  ${chalk.bold.white("Time Remaining:")}`);
    console.log();
    console.log(
      `    ${chalk.bold.magenta(String(breakdown.days).padStart(4))} ${chalk.dim("days")}`,
    );
    console.log(
      `    ${chalk.bold.cyan(String(breakdown.hours).padStart(4))} ${chalk.dim("hours")}`,
    );
    console.log(
      `    ${chalk.bold.green(String(breakdown.minutes).padStart(4))} ${chalk.dim("minutes")}`,
    );
    console.log(
      `    ${chalk.bold.yellow(String(breakdown.seconds).padStart(4))} ${chalk.dim("seconds")}`,
    );
  }
  private displayTotals(
    breakdown: ReturnType<typeof this.breakdownTime>,
  ): void {
    Logger.label("Total weeks:", breakdown.totalWeeks.toString());
    Logger.label("Total hours:", breakdown.totalHours.toLocaleString());
    Logger.label("Total minutes:", breakdown.totalMinutes.toLocaleString());
    Logger.label("Total seconds:", breakdown.totalSeconds.toLocaleString());
  }
  private handlePastDate(label: string, now: Date, target: Date): void {
    Logger.blank();
    Logger.warning(`"${label}" has already passed!`);
    const msSincePassed = now.getTime() - target.getTime();
    const daysSincePassed = Math.floor(msSincePassed / (1000 * 60 * 60 * 24));
    Logger.info(`That was ${daysSincePassed} day(s) ago.`);
    Logger.blank();
  }
  register(): void {
    this.program
      .command("countdown <date>")
      .description(chalk.yellow(this.meta.description))
      .option("-l, --label <label>", "Label for this event", "Target Date")
      .action((date: string, options: CountdownOptions) => {
        this.safeExecute(async () => {
          Validator.isValidDate(date);
          const now = new Date();
          const target = new Date(date + "T00:00:00");
          const eventLabel = options.label || date;
          if (target <= now) {
            this.handlePastDate(eventLabel, now, target);
            return;
          }
          const totalMs = target.getTime() - now.getTime();
          const breakdown = this.breakdownTime(totalMs);
          const progress = this.calculateProgress(breakdown.days);
          Logger.blank();
          Logger.title(`⏳ Countdown — ${eventLabel}`);
          Logger.label("Target date:", this.formatTargetDate(target));
          Logger.label("Right now:", now.toLocaleString());
          Logger.divider();
          this.displayTimeRemaining(breakdown);
          Logger.blank();
          Logger.divider();
          this.displayTotals(breakdown);
          Logger.blank();
          console.log(`  ${chalk.dim("Progress:")}`);
          console.log(`  ${this.buildProgressBar(progress)}`);
          Logger.blank();
          Logger.success("Countdown calculated.");
          Logger.blank();
        });
      });
  }
}
