import { Logger } from './logger.util';

export class RetryUtil {
  public static async executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 2,
    delayMs: number = 1000
  ): Promise<T> {
    let lastError: any;
    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        if (attempt <= maxRetries) {
          Logger.warn(`Retry attempt ${attempt}/${maxRetries} after error: ${error}`);
          await new Promise((res) => setTimeout(res, delayMs));
        }
      }
    }
    throw lastError;
  }
}
