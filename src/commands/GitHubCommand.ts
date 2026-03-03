import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { Validator } from "../utils/Validator";
import { ApiClient } from "../utils/ApiClient";
interface GitHubOptions {
  repos?: boolean;
}
export class GitHubCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "github",
    description: "Fetch and display a GitHub user's profile information",
    usage: "volt github <username> [options]",
    examples: [
      "volt github torvalds",
      "volt github sindresorhus --repos",
      "volt github gaearon",
    ],
  };
  private api: ApiClient;
  constructor(program: Command) {
    super(program);
    this.api = ApiClient.getInstance();
  }
  private formatJoinDate(dateString: string): string {
    const date = new Date(dateString);
    const formatted = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return formatted;
  }
  private displayProfile(user: any): void {
    Logger.label("Name:", user.name || "(not set)");
    Logger.label("Username:", `@${user.login}`);
    Logger.label("Bio:", user.bio || "(no bio)");
    Logger.label("Location:", user.location || "(not set)");
    Logger.label("Company:", user.company || "(not set)");
    Logger.label("Website:", user.blog || "(not set)");
    const twitter = user.twitter_username
      ? `@${user.twitter_username}`
      : "(not set)";
    Logger.label("Twitter:", twitter);
    Logger.divider();
    Logger.label("Public Repos:", user.public_repos.toString());
    Logger.label("Public Gists:", user.public_gists.toString());
    Logger.label("Followers:", user.followers.toLocaleString());
    Logger.label("Following:", user.following.toLocaleString());
    Logger.divider();
    const hireableText = user.hireable ? "✅ Yes" : "❌ No / Not specified";
    Logger.label("Hireable:", hireableText);
    const joinDate = this.formatJoinDate(user.created_at);
    Logger.label("Member since:", joinDate);
    Logger.label("Profile URL:", chalk.underline(user.html_url));
  }
  private displayRepos(repos: any[], username: string): void {
    Logger.title(`⭐ Top Repositories for @${username}`);
    if (repos.length === 0) {
      Logger.info("No public repositories found.");
      return;
    }
    for (let i = 0; i < repos.length; i++) {
      const repo = repos[i];
      const number = i + 1;
      const language = repo.language || "N/A";
      console.log(
        `  ${chalk.bold.yellow(`${number}.`)} ${chalk.bold.white(repo.name)} ${chalk.dim(`[${language}]`)} — ⭐ ${repo.stargazers_count}`,
      );
      if (repo.description) {
        console.log(`     ${chalk.dim(repo.description)}`);
      }
      console.log();
    }
  }
  register(): void {
    this.program
      .command("github <username>")
      .description(chalk.yellow(this.meta.description))
      .option("-r, --repos", "Show top 5 repositories by stars")
      .action((username: string, options: GitHubOptions) => {
        this.safeExecute(async () => {
          Validator.isNonEmpty(username, "Username");
          Validator.isValidGithubUsername(username);
          console.log(
            chalk.dim(`\n  Fetching GitHub profile for @${username}...`),
          );
          const user = await this.api.getGitHubUser(username);
          Logger.title(`🐙 GitHub Profile — @${user.login}`);
          this.displayProfile(user);
          Logger.blank();
          if (options.repos) {
            console.log(chalk.dim("  Fetching top repositories..."));
            const repos = await this.api.getGitHubRepos(username);
            this.displayRepos(repos, user.login);
          }
          Logger.success("Profile fetched successfully from GitHub API.");
          Logger.blank();
        });
      });
  }
}
