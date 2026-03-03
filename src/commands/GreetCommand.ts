import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { Validator } from "../utils/Validator";
interface GreetOptions {
  shout?: boolean;
  formal?: boolean;
  language?: string;
}
export class GreetCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "greet",
    description: "Greet someone by name with personality",
    usage: "volt greet <name> [options]",
    examples: [
      "volt greet Alice",
      "volt greet Bob --shout",
      "volt greet Carlos --formal",
      "volt greet Yuki --language jp",
    ],
  };
  private greetings: Record<string, string[]> = {
    en: ["Hello", "Hi", "Hey", "Greetings", "Howdy"],
    es: ["¡Hola", "Buenos días", "Buenas tardes"],
    fr: ["Bonjour", "Salut", "Bonsoir"],
    de: ["Hallo", "Guten Tag", "Moin"],
    jp: ["こんにちは (Konnichiwa)", "おはよう (Ohayo)", "やあ (Yaa)"],
    hi: ["नमस्ते (Namaste)", "हैलो (Hello)", "प्रणाम (Pranam)"],
  };
  constructor(program: Command) {
    super(program);
  }
  private pickGreeting(language: string): string {
    const greetList = this.greetings[language] || this.greetings["en"];
    const randomIndex = Math.floor(Math.random() * greetList.length);
    return greetList[randomIndex];
  }
  private getTimeOfDayGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) {
      return "Good morning";
    } else if (hour < 17) {
      return "Good afternoon";
    } else {
      return "Good evening";
    }
  }
  private buildMessage(
    name: string,
    greeting: string,
    options: GreetOptions,
  ): string {
    let message = "";
    if (options.formal) {
      message = `  Dear ${name}, ${greeting}! Welcome.`;
    } else {
      message = `  ${greeting}, ${name}! 🎉`;
    }
    if (options.shout) {
      message = message.toUpperCase();
    }
    return message;
  }
  private getModeLabel(options: GreetOptions): string {
    if (options.shout) {
      return "SHOUT 📢";
    } else if (options.formal) {
      return "Formal 🎩";
    } else {
      return "Casual 👋";
    }
  }
  register(): void {
    this.program
      .command("greet <name>")
      .description(chalk.yellow(this.meta.description))
      .option("-s, --shout", "Shout the greeting in uppercase")
      .option("-f, --formal", "Use a formal greeting style")
      .option("-l, --language <lang>", "Language: en, es, fr, de, jp, hi", "en")
      .action((name: string, options: GreetOptions) => {
        this.safeExecute(async () => {
          Validator.isValidName(name);
          const language = options.language || "en";
          const greeting = this.pickGreeting(language);
          const timeGreet = this.getTimeOfDayGreeting();
          const message = this.buildMessage(name, greeting, options);
          const modeLabel = this.getModeLabel(options);
          Logger.blank();
          console.log(
            chalk.bold.magenta(`  ╔══════════════════════════════════╗`),
          );
          console.log(chalk.bold.white(`  ║  ${message.padEnd(34)}║`));
          console.log(
            chalk.bold.white(`  ║  ${timeGreet}, ${name}!`.padEnd(36) + `║`),
          );
          console.log(
            chalk.bold.magenta(`  ╚══════════════════════════════════╝`),
          );
          Logger.blank();
          Logger.label("Greeting language:", language.toUpperCase());
          Logger.label("Time of day:", timeGreet);
          Logger.label("Mode:", modeLabel);
          Logger.blank();
        });
      });
  }
}
