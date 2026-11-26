import { BasePage } from './base.page';

export class ScreeningResultsPage extends BasePage {
  private title = '//*[@text="Analysis Results"]';
  private riskLevelText = '//*[contains(@text, "Risk Level:")]';
  private confidenceText = '//*[contains(@text, "Confidence:")]';
  private findHospitalsButton = '//android.widget.Button[contains(@text, "Find Nearby Hospitals")]';
  private downloadReportButton = '//android.widget.Button[contains(@text, "Download Report")]';
  private returnDashboardButton = '//android.widget.Button[contains(@text, "Return to Dashboard")]';

  public async isDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.title);
  }

  public async getRiskLevel(): Promise<string> {
    return await this.getText(this.riskLevelText);
  }

  public async getConfidence(): Promise<string> {
    return await this.getText(this.confidenceText);
  }

  public async clickDownloadReport() {
    await this.clickElement(this.downloadReportButton);
  }

  public async clickFindHospitals() {
    await this.clickElement(this.findHospitalsButton);
  }

  public async returnToDashboard() {
    await this.clickElement(this.returnDashboardButton);
  }
}
