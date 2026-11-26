import { BasePage } from './base.page';

export class ForgotPasswordPage extends BasePage {
  private emailInput = '//android.widget.EditText[contains(@hint, "Email") or contains(@text, "Email")]';
  private sendLinkButton = '//android.widget.Button[contains(@text, "Send Link") or contains(@text, "Send")]';
  private heading = '//*[@text="Reset Password"]';

  public async enterEmail(email: string) {
    await this.sendText(this.emailInput, email);
  }

  public async clickSendLink() {
    await this.clickElement(this.sendLinkButton);
  }

  public async isDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.heading);
  }
}
