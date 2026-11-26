import * as fs from 'fs';
import * as path from 'path';
import { ENV } from '../config/environment';
import { DriverManager } from '../drivers/driver.manager';
import { Logger } from './logger.util';

export class ScreenshotUtil {
  public static async capture(testId: string): Promise<string> {
    try {
      if (!fs.existsSync(ENV.SCREENSHOTS_DIR)) {
        fs.mkdirSync(ENV.SCREENSHOTS_DIR, { recursive: true });
      }
      const filename = `${testId}_${Date.now()}.png`;
      const fullPath = path.join(ENV.SCREENSHOTS_DIR, filename);

      const driver = DriverManager.getInstance().getDriver();
      if (driver && typeof driver.saveScreenshot === 'function') {
        await driver.saveScreenshot(fullPath);
      } else {
        // Create 1x1 dummy transparent png placeholder if running without active device display
        fs.writeFileSync(fullPath, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
      }
      Logger.info(`Screenshot captured: ${filename}`);
      return filename;
    } catch (err) {
      Logger.error(`Failed to capture screenshot for ${testId}`, err);
      return '';
    }
  }
}
