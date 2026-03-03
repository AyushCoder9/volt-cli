import { Command } from "commander";
import { Logger } from "../utils/Logger";
export interface CommandMeta {
  name: string;
  description: string;
  usage: string;
  examples: string[];
}
export abstract class BaseCommand {
  protected program: Command;
  abstract readonly meta: CommandMeta;
  constructor(program: Command) {
    this.program = program;
  }
  
  abstract register(): void;
  
  protected async safeExecute(fn: () => Promise<void>): Promise<void> {
    try {
      await fn();
    } catch (err: unknown) {
      if (err instanceof Error) {
        const axiosError = err as any;
        if (axiosError.response) {
          const status = axiosError.response.status;
          if (status === 404) {
            Logger.error(`Not found (404): The requested resource does not exist.`);
          } else if (status === 403) {
            Logger.error(`Access denied (403): Rate limit exceeded or unauthorized.`);
          } else if (status === 429) {
            Logger.error(`Too many requests (429): Please wait before trying again.`);
          } else {
            Logger.error(`API Error ${status}: ${axiosError.response.statusText}`);
          }
        } else if (axiosError.code === "ECONNREFUSED" || axiosError.code === "ENOTFOUND") {
          Logger.error(`Network error: Cannot connect to the server. Check your internet connection.`);
        } else {
          Logger.error(err.message);
        }
      } else {
        Logger.error("An unexpected error occurred.");
      }
      process.exit(1);
    }
  }
}
