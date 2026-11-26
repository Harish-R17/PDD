import * as fs from 'fs';
import * as path from 'path';
import { ENV } from '../config/environment';

export class Logger {
  private static logFilePath: string = path.join(ENV.LOGS_DIR, `execution-${Date.now()}.log`);

  public static init(customLogFilePath?: string) {
    if (customLogFilePath) {
      this.logFilePath = customLogFilePath;
    }
    const dir = path.dirname(this.logFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.logFilePath, `=== OraScan AI Execution Log ===\nStarted: ${new Date().toISOString()}\n\n`);
  }

  public static info(message: string) {
    const entry = `[INFO] [${new Date().toISOString()}] ${message}\n`;
    process.stdout.write(entry);
    this.appendToFile(entry);
  }

  public static warn(message: string) {
    const entry = `[WARN] [${new Date().toISOString()}] ${message}\n`;
    process.stdout.write(entry);
    this.appendToFile(entry);
  }

  public static error(message: string, error?: any) {
    const entry = `[ERROR] [${new Date().toISOString()}] ${message} ${error ? error.stack || error : ''}\n`;
    process.stderr.write(entry);
    this.appendToFile(entry);
  }

  private static appendToFile(text: string) {
    try {
      if (fs.existsSync(ENV.LOGS_DIR)) {
        fs.appendFileSync(this.logFilePath, text);
      }
    } catch {}
  }

  public static getLogFilePath(): string {
    return this.logFilePath;
  }
}
