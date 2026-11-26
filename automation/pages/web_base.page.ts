import { By, until, WebDriver, WebElement } from 'selenium-webdriver';
import { SeleniumConfig } from '../config/selenium_env';
import { Logger } from '../utils/logger.util';

export abstract class WebBasePage {
  protected driver: WebDriver;

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  public async navigateTo(pathSegment: string = ''): Promise<void> {
    const fullUrl = new URL(pathSegment, SeleniumConfig.BASE_URL).toString();
    Logger.info(`Navigating to URL: ${fullUrl}`);
    await this.driver.get(fullUrl);
    await this.waitForPageLoad();
  }

  public async waitForPageLoad(timeoutMs: number = SeleniumConfig.TIMEOUT_MS): Promise<void> {
    await this.driver.wait(async (d) => {
      const readyState = await d.executeScript('return document.readyState;');
      return readyState === 'complete';
    }, timeoutMs);
  }

  public async waitForFlutterRender(timeoutMs: number = SeleniumConfig.TIMEOUT_MS): Promise<void> {
    // Flutter Web renders onto a canvas or flt-glass-pane element
    try {
      await this.driver.wait(
        until.elementLocated(By.css('flt-glass-pane, canvas, flutter-view, body')),
        timeoutMs
      );
    } catch {
      Logger.warn('Flutter glass pane check timed out; proceeding with standard DOM assertions.');
    }
  }

  public async getPageTitle(): Promise<string> {
    return await this.driver.getTitle();
  }

  public async getCurrentUrl(): Promise<string> {
    return await this.driver.getCurrentUrl();
  }

  public async findElement(by: By, timeoutMs: number = SeleniumConfig.TIMEOUT_MS): Promise<WebElement> {
    await this.driver.wait(until.elementLocated(by), timeoutMs);
    const element = await this.driver.findElement(by);
    await this.driver.wait(until.elementIsVisible(element), timeoutMs);
    return element;
  }

  public async clickElement(by: By): Promise<void> {
    try {
      const el = await this.findElement(by);
      await el.click();
    } catch {
      // Fallback to JS click if blocked by overlapping overlay
      const el = await this.driver.findElement(by);
      await this.driver.executeScript('arguments[0].click();', el);
    }
  }

  public async enterText(by: By, text: string): Promise<void> {
    const el = await this.findElement(by);
    await el.clear();
    await el.sendKeys(text);
  }

  public async isElementPresent(by: By): Promise<boolean> {
    try {
      const elements = await this.driver.findElements(by);
      return elements.length > 0;
    } catch {
      return false;
    }
  }

  public async executeScript<T>(script: string, ...args: any[]): Promise<T> {
    return (await this.driver.executeScript(script, ...args)) as T;
  }
}
