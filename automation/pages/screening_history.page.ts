import { BasePage } from './base.page';

export class ScreeningHistoryPage extends BasePage {
  private title = '//*[@text="Screening History"]';
  private searchInput = '//android.widget.EditText[contains(@hint, "Search patient") or contains(@text, "Search")]';
  private filterAll = '//*[contains(@text, "All")]';
  private filterHigh = '//*[contains(@text, "High")]';
  private filterMedium = '//*[contains(@text, "Medium")]';
  private filterLow = '//*[contains(@text, "Low")]';
  private recordsList = '//android.widget.ScrollView//android.widget.TextView';

  public async isDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.title);
  }

  public async filterByRisk(risk: 'All' | 'High' | 'Medium' | 'Low') {
    switch (risk) {
      case 'High': await this.clickElement(this.filterHigh); break;
      case 'Medium': await this.clickElement(this.filterMedium); break;
      case 'Low': await this.clickElement(this.filterLow); break;
      default: await this.clickElement(this.filterAll); break;
    }
  }

  public async searchHistory(query: string) {
    await this.sendText(this.searchInput, query);
  }
}
