import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  // Selectors mapped to Flutter semantics & accessibility labels
  private emailInput = '//android.widget.EditText[contains(@text, "Email") or contains(@hint, "Email")]';
  private passwordInput = '//android.widget.EditText[contains(@text, "Password") or contains(@hint, "Password")]';
  private loginButton = '//android.widget.Button[contains(@text, "Login") or @content-desc="Login"]';
  private rememberMeCheckbox = '//android.widget.CheckBox';
  private forgotPasswordLink = '//*[@text="Forgot Password?" or @content-desc="Forgot Password?"]';
  private signUpLink = '//*[contains(@text, "Don\'t have an account? Sign Up")]';
  private welcomeHeading = '//*[@text="Welcome Back"]';

  public async enterEmail(email: string) {
    await this.sendText(this.emailInput, email);
  }

  public async enterPassword(password: string) {
    await this.sendText(this.passwordInput, password);
  }

  public async toggleRememberMe() {
    await this.clickElement(this.rememberMeCheckbox);
  }

  public async clickLogin() {
    await this.clickElement(this.loginButton);
  }

  public async clickForgotPassword() {
    await this.clickElement(this.forgotPasswordLink);
  }

  public async clickSignUp() {
    await this.clickElement(this.signUpLink);
  }

  public async isWelcomeDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.welcomeHeading);
  }

  public async login(email: string, pass: string) {
    await this.enterEmail(email);
    await this.enterPassword(pass);
    await this.clickLogin();
  }
}
