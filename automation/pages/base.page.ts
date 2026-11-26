import { DriverManager } from '../drivers/driver.manager';

export abstract class BasePage {
  protected driver: any;

  constructor() {
    this.driver = DriverManager.getInstance().getDriver();
  }

  protected async findElement(selector: string) {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout: 10000 });
    return el;
  }

  protected async clickElement(selector: string) {
    const el = await this.findElement(selector);
    await el.click();
  }

  protected async sendText(selector: string, text: string) {
    const el = await this.findElement(selector);
    await el.clearValue();
    await el.setValue(text);
  }

  protected async getText(selector: string): Promise<string> {
    const el = await this.findElement(selector);
    return await el.getText();
  }

  protected async isElementVisible(selector: string): Promise<boolean> {
    try {
      const el = await this.driver.$(selector);
      return await el.isDisplayed();
    } catch {
      return false;
    }
  }

  public async pause(ms: number) {
    await this.driver.pause(ms);
  }
}
