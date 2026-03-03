import { Command } from "commander";
import chalk from "chalk";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { Validator } from "../utils/Validator";
interface FileInfoOptions {
  hash?: boolean;
  lines?: boolean;
  words?: boolean;
}
export class FileInfoCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "fileinfo",
    description: "Inspect a file — size, type, timestamps, checksum & stats",
    usage: "volt fileinfo <filename> [options]",
    examples: [
      "volt fileinfo README.md",
      "volt fileinfo package.json --hash",
      "volt fileinfo src/index.ts --lines --words",
    ],
  };
  private fileTypeMap: Record<string, string> = {
    ".ts": "TypeScript source",
    ".js": "JavaScript source",
    ".json": "JSON data",
    ".md": "Markdown document",
    ".txt": "Plain text",
    ".html": "HTML document",
    ".css": "CSS stylesheet",
    ".png": "PNG image",
    ".jpg": "JPEG image",
    ".jpeg": "JPEG image",
    ".pdf": "PDF document",
    ".csv": "CSV data",
    ".sh": "Shell script",
    ".py": "Python source",
    ".env": "Environment config",
  };
  private textExtensions: string[] = [
    ".ts",
    ".js",
    ".json",
    ".md",
    ".txt",
    ".html",
    ".css",
    ".csv",
    ".sh",
    ".py",
    ".env",
    ".yaml",
    ".yml",
    ".xml",
  ];
  constructor(program: Command) {
    super(program);
  }
  private formatBytes(bytes: number): string {
    if (bytes === 0) {
      return "0 Bytes";
    }
    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const base = 1024;
    const unitIndex = Math.floor(Math.log(bytes) / Math.log(base));
    const value = bytes / Math.pow(base, unitIndex);
    const rounded = parseFloat(value.toFixed(2));
    return `${rounded} ${units[unitIndex]}`;
  }
  private getExtension(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    if (ext === "") {
      return "(no extension)";
    }
    return ext;
  }
  private getFileTypeHint(extension: string): string {
    const type = this.fileTypeMap[extension];
    if (type) {
      return type;
    }
    return "Unknown file type";
  }
  private isTextFile(extension: string): boolean {
    return this.textExtensions.includes(extension);
  }
  private computeFileHash(filePath: string): string {
    const fileContent = fs.readFileSync(filePath);
    const hash = crypto.createHash("sha256").update(fileContent).digest("hex");
    return hash;
  }
  private countLines(content: string): number {
    const lines = content.split("\n");
    return lines.length;
  }
  private countWords(content: string): number {
    const words = content.split(/\s+/).filter(Boolean);
    return words.length;
  }
  register(): void {
    this.program
      .command("fileinfo <filename>")
      .description(chalk.yellow(this.meta.description))
      .option("--hash", "Show SHA-256 checksum of the file")
      .option("--lines", "Count lines in the file (text files only)")
      .option("--words", "Count words in the file (text files only)")
      .action((filename: string, options: FileInfoOptions) => {
        this.safeExecute(async () => {
          Validator.isNonEmpty(filename, "Filename");
          const resolvedPath = path.resolve(filename);
          if (!fs.existsSync(resolvedPath)) {
            throw new Error(`File not found: "${filename}"`);
          }
          const stat = fs.statSync(resolvedPath);
          const ext = this.getExtension(filename);
          Logger.title(`📄 File Info: ${path.basename(filename)}`);
          Logger.label("Full path:", resolvedPath);
          Logger.label("File name:", path.basename(filename));
          Logger.label("Extension:", ext);
          Logger.label("Type hint:", this.getFileTypeHint(ext));
          Logger.label("Size:", this.formatBytes(stat.size));
          Logger.label("Is file:", stat.isFile() ? "✔ Yes" : "✖ No");
          Logger.label("Is directory:", stat.isDirectory() ? "✔ Yes" : "✖ No");
          Logger.divider();
          Logger.label("Created:", stat.birthtime.toLocaleString());
          Logger.label("Modified:", stat.mtime.toLocaleString());
          Logger.label("Accessed:", stat.atime.toLocaleString());
          const wantsTextStats = options.lines || options.words;
          if (wantsTextStats && this.isTextFile(ext)) {
            const content = fs.readFileSync(resolvedPath, "utf-8");
            Logger.divider();
            if (options.lines) {
              const lineCount = this.countLines(content);
              Logger.label("Line count:", lineCount.toString());
            }
            if (options.words) {
              const wordCount = this.countWords(content);
              Logger.label("Word count:", wordCount.toString());
              Logger.label("Char count:", content.length.toString());
            }
          }
          if (options.hash) {
            Logger.divider();
            const hash = this.computeFileHash(resolvedPath);
            const shortHash = hash.slice(0, 32) + "...";
            Logger.label("SHA-256:", shortHash);
            console.log(`\n  ${chalk.dim("Full hash:")}`);
            console.log(`  ${chalk.cyan(hash)}`);
          }
          Logger.blank();
          Logger.success("File analysis complete.");
          Logger.blank();
        });
      });
  }
}
