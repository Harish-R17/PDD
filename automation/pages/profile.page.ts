import { BasePage } from './base.page';

export class ProfilePage extends BasePage {
  private title = '//*[@text="Profile"]';
  private fullNameInput = '//android.widget.EditText[contains(@hint, "Full Name") or contains(@text, "Full Name")]';
  private phoneInput = '//android.widget.EditText[contains(@hint, "Phone") or contains(@text, "Phone")]';
  private saveChangesButton = '//android.widget.Button[contains(@text, "Save Changes")]';
  private changePasswordButton = '//*[contains(@text, "Change Password")]';
  private logoutButton = '//*[contains(@text, "Log Out") or @content-desc="Log Out"]';

  public async isDisplayed(): Promise<boolean> {
    return await this.isElementVisible(this.title);
  }

  public async updateProfile(name: string, phone: string) {
    await this.sendText(this.fullNameInput, name);
    await this.sendText(this.phoneInput, phone);
    await this.clickElement(this.saveChangesButton);
  }

  public async clickChangePassword() {
    await this.clickElement(this.changePasswordButton);
  }

  public async clickLogOut() {
    await this.clickElement(this.logoutButton);
  }
}
