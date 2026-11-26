import { BasePage } from './base.page';

export class DashboardPage extends BasePage {
  private title = '//*[@text="OraScan AI"]';
  private greeting = '//*[contains(@text, "Hello,")]';
  private newScreeningCard = '//*[contains(@text, "New Screening")]';
  private historyCard = '//*[contains(@text, "Screening History")]';
  private profileIcon = '//android.widget.Button[@content-desc="Profile" or contains(@content-desc, "Profile")]';

  public async isDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.title);
  }

  public async getGreetingText(): Promise<string> {
    return await this.getText(this.greeting);
  }

  public async clickNewScreening() {
    await this.clickElement(this.newScreeningCard);
  }

  public async clickScreeningHistory() {
    await this.clickElement(this.historyCard);
  }

  public async clickProfile() {
    await this.clickElement(this.profileIcon);
  }
}
