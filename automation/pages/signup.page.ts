import { BasePage } from './base.page';

export class SignUpPage extends BasePage {
  private nameInput = '//android.widget.EditText[contains(@text, "Full Name") or contains(@hint, "Full Name")]';
  private phoneInput = '//android.widget.EditText[contains(@text, "Phone") or contains(@hint, "Phone")]';
  private emailInput = '//android.widget.EditText[contains(@text, "Email") or contains(@hint, "Email")]';
  private passwordInput = '//android.widget.EditText[contains(@hint, "Password")][1]';
  private confirmPasswordInput = '//android.widget.EditText[contains(@hint, "Confirm") or contains(@text, "Confirm")]';
  private signUpButton = '//android.widget.Button[contains(@text, "Sign Up")]';
  private heading = '//*[@text="Create Account"]';

  public async register(name: string, phone: string, email: string, pass: string, confirmPass: string) {
    await this.sendText(this.nameInput, name);
    await this.sendText(this.phoneInput, phone);
    await this.sendText(this.emailInput, email);
    await this.sendText(this.passwordInput, pass);
    await this.sendText(this.confirmPasswordInput, confirmPass);
    await this.clickElement(this.signUpButton);
  }

  public async isDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.heading);
  }
}
