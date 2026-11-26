import { Builder, By, Capabilities, logging, until, WebDriver, WebElement } from 'selenium-webdriver';
import * as chrome from 'selenium-webdriver/chrome';
import * as fs from 'fs';
import * as path from 'path';
import { SeleniumConfig } from '../config/selenium_env';
import { Logger } from '../utils/logger.util';

export class SeleniumDriverManager {
  private static instance: SeleniumDriverManager;
  private driver: WebDriver | null = null;

  private constructor() {}

  public static getInstance(): SeleniumDriverManager {
    if (!SeleniumDriverManager.instance) {
      SeleniumDriverManager.instance = new SeleniumDriverManager();
    }
    return SeleniumDriverManager.instance;
  }

  public async getDriver(): Promise<WebDriver> {
    if (!this.driver) {
      this.driver = await this.createDriver();
    }
    return this.driver;
  }

  private async createDriver(): Promise<WebDriver> {
    Logger.info(`Initializing Selenium WebDriver for live target: ${SeleniumConfig.BASE_URL}`);

    const options = new chrome.Options();
    if (SeleniumConfig.HEADLESS) {
      options.addArguments('--headless=new');
    }
    options.addArguments(
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      `--window-size=${SeleniumConfig.WINDOW_WIDTH},${SeleniumConfig.WINDOW_HEIGHT}`,
      '--disable-extensions',
      '--ignore-certificate-errors',
      '--allow-insecure-localhost',
      '--disable-web-security'
    );

    // Enable browser console logging
    const logPrefs = new logging.Preferences();
    logPrefs.setLevel(logging.Type.BROWSER, logging.Level.ALL);
    options.setLoggingPrefs(logPrefs);

    const driver = await new Builder()
      .forBrowser(SeleniumConfig.BROWSER)
      .setChromeOptions(options)
      .build();

    await driver.manage().setTimeouts({
      implicit: SeleniumConfig.IMPLICIT_WAIT_MS,
      pageLoad: SeleniumConfig.TIMEOUT_MS,
      script: SeleniumConfig.TIMEOUT_MS,
    });

    await driver.manage().window().setRect({
      width: SeleniumConfig.WINDOW_WIDTH,
      height: SeleniumConfig.WINDOW_HEIGHT,
    });

    Logger.info('Selenium Headless Chrome WebDriver successfully started.');
    return driver;
  }

  public async captureScreenshot(testId: string, outputDir: string): Promise<string> {
    if (!this.driver) return '';
    try {
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      const screenshotData = await this.driver.takeScreenshot();
      const filePath = path.join(outputDir, `${testId}_${Date.now()}.png`);
      fs.writeFileSync(filePath, screenshotData, 'base64');
      return filePath;
    } catch (err) {
      Logger.error(`Failed to capture screenshot for ${testId}: ${err}`);
      return '';
    }
  }

  public async getBrowserConsoleLogs(): Promise<string[]> {
    if (!this.driver) return [];
    try {
      const logs = await this.driver.manage().logs().get(logging.Type.BROWSER);
      return logs.map(entry => `[${new Date(entry.timestamp).toISOString()}] [${entry.level.name}] ${entry.message}`);
    } catch {
      return [];
    }
  }

  public async quitDriver(): Promise<void> {
    if (this.driver) {
      try {
        await this.driver.quit();
      } catch (e) {
        Logger.warn(`Driver quit exception (ignored): ${e}`);
      } finally {
        this.driver = null;
      }
    }
  }
}
