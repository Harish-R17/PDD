import { BasePage } from './base.page';

export class NewScreeningPage extends BasePage {
  private patientNameInput = '//android.widget.EditText[contains(@hint, "John Doe") or contains(@text, "John Doe")]';
  private patientAgeInput = '//android.widget.EditText[contains(@hint, "45") or contains(@text, "45")]';
  private symptomsInput = '//android.widget.EditText[contains(@hint, "mouth pain") or contains(@text, "mouth pain")]';
  private uploadArea = '//*[contains(@text, "Tap to capture or upload image")]';
  private analyzeButton = '//android.widget.Button[contains(@text, "Start AI Analysis")]';
  private title = '//*[@text="New Screening"]';

  public async isDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.title);
  }

  public async fillPatientDetails(name: string, age: string, symptoms?: string) {
    await this.sendText(this.patientNameInput, name);
    await this.sendText(this.patientAgeInput, age);
    if (symptoms) {
      await this.sendText(this.symptomsInput, symptoms);
    }
  }

  public async selectSmokingHabit(habit: 'Never' | 'Former' | 'Current') {
    const radio = `//*[@text="${habit}"]`;
    await this.clickElement(radio);
  }

  public async selectDrinkingHabit(habit: 'Never' | 'Social' | 'Heavy') {
    const radio = `//*[@text="${habit}"]`;
    await this.clickElement(radio);
  }

  public async tapUploadArea() {
    await this.clickElement(this.uploadArea);
  }

  public async clickStartAnalysis() {
    await this.clickElement(this.analyzeButton);
  }
}
