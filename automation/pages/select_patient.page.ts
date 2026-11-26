import { BasePage } from './base.page';

export class SelectPatientPage extends BasePage {
  private newPatientTab = '//*[contains(@text, "New Patient")]';
  private existingPatientTab = '//*[contains(@text, "Existing Patient")]';
  private searchInput = '//android.widget.EditText[contains(@hint, "Search patient") or contains(@text, "Search")]';
  private patientCards = '//android.view.ViewGroup[contains(@content-desc, "patient") or .//android.widget.TextView]';
  private title = '//*[@text="Start a Screening"]';

  public async isDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.title);
  }

  public async selectNewPatient() {
    await this.clickElement(this.newPatientTab);
  }

  public async selectExistingPatientTab() {
    await this.clickElement(this.existingPatientTab);
  }

  public async searchPatient(query: string) {
    await this.sendText(this.searchInput, query);
  }

  public async selectFirstPatient() {
    await this.clickElement(this.patientCards);
  }
}
