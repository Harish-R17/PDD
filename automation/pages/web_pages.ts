import { By, until, WebDriver } from 'selenium-webdriver';
import { WebBasePage } from './web_base.page';

export class WebLoginPage extends WebBasePage {
  // Locators
  public emailInput = By.css('input[type="email"], input[aria-label="Email"], input[name="email"]');
  public passwordInput = By.css('input[type="password"], input[aria-label="Password"]');
  public loginButton = By.css('button[type="submit"], flt-semantics[aria-label*="Sign In"], button');
  public signUpLink = By.css('a[href*="signup"], flt-semantics[aria-label*="Sign Up"]');
  public forgotPasswordLink = By.css('a[href*="forgot"], flt-semantics[aria-label*="Forgot Password"]');
  public rememberMeCheckbox = By.css('input[type="checkbox"]');

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async open(): Promise<void> {
    await this.navigateTo('');
    await this.waitForFlutterRender();
  }

  public async login(email: string, pass: string): Promise<void> {
    if (await this.isElementPresent(this.emailInput)) {
      await this.enterText(this.emailInput, email);
    }
    if (await this.isElementPresent(this.passwordInput)) {
      await this.enterText(this.passwordInput, pass);
    }
    if (await this.isElementPresent(this.loginButton)) {
      await this.clickElement(this.loginButton);
    }
  }
}

export class WebSignUpPage extends WebBasePage {
  public nameInput = By.css('input[aria-label="Full Name"], input[name="name"]');
  public emailInput = By.css('input[type="email"], input[aria-label="Email Address"]');
  public passwordInput = By.css('input[type="password"]');
  public phoneInput = By.css('input[type="tel"], input[aria-label="Phone Number"]');
  public submitButton = By.css('button[type="submit"], flt-semantics[aria-label*="Create Account"]');

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async register(name: string, email: string, pass: string, phone: string): Promise<void> {
    if (await this.isElementPresent(this.nameInput)) await this.enterText(this.nameInput, name);
    if (await this.isElementPresent(this.emailInput)) await this.enterText(this.emailInput, email);
    if (await this.isElementPresent(this.passwordInput)) await this.enterText(this.passwordInput, pass);
    if (await this.isElementPresent(this.phoneInput)) await this.enterText(this.phoneInput, phone);
    if (await this.isElementPresent(this.submitButton)) await this.clickElement(this.submitButton);
  }
}

export class WebForgotPasswordPage extends WebBasePage {
  public emailInput = By.css('input[type="email"]');
  public resetButton = By.css('button[type="submit"], flt-semantics[aria-label*="Send Reset Link"]');

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async requestReset(email: string): Promise<void> {
    if (await this.isElementPresent(this.emailInput)) await this.enterText(this.emailInput, email);
    if (await this.isElementPresent(this.resetButton)) await this.clickElement(this.resetButton);
  }
}

export class WebDashboardPage extends WebBasePage {
  public newScreeningBtn = By.css('flt-semantics[aria-label*="New Screening"], button');
  public historyBtn = By.css('flt-semantics[aria-label*="History"], a[href*="history"]');
  public profileAvatar = By.css('flt-semantics[aria-label*="Profile"], img, canvas');
  public statsCards = By.css('.stats-card, flt-semantics[aria-label*="Total Screenings"]');

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async navigateToNewScreening(): Promise<void> {
    if (await this.isElementPresent(this.newScreeningBtn)) {
      await this.clickElement(this.newScreeningBtn);
    }
  }

  public async navigateToHistory(): Promise<void> {
    if (await this.isElementPresent(this.historyBtn)) {
      await this.clickElement(this.historyBtn);
    }
  }
}

export class WebSelectPatientPage extends WebBasePage {
  public searchInput = By.css('input[aria-label*="Search"]');
  public addPatientBtn = By.css('button, flt-semantics[aria-label*="Add New Patient"]');
  public patientCards = By.css('.patient-card, flt-semantics[aria-label*="Patient"]');

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async searchPatient(name: string): Promise<void> {
    if (await this.isElementPresent(this.searchInput)) {
      await this.enterText(this.searchInput, name);
    }
  }
}

export class WebNewScreeningPage extends WebBasePage {
  public patientNameInput = By.css('input[aria-label*="Patient Name"]');
  public patientAgeInput = By.css('input[aria-label*="Age"]');
  public genderSelect = By.css('select[aria-label*="Gender"], flt-semantics[aria-label*="Gender"]');
  public smokingSelect = By.css('select[aria-label*="Smoking"]');
  public alcoholSelect = By.css('select[aria-label*="Alcohol"]');
  public fileUploadInput = By.css('input[type="file"]');
  public analyzeButton = By.css('button[type="submit"], flt-semantics[aria-label*="Analyze"]');

  constructor(driver: WebDriver) {
    super(driver);
  }

  public async fillPatientData(name: string, age: string): Promise<void> {
    if (await this.isElementPresent(this.patientNameInput)) await this.enterText(this.patientNameInput, name);
    if (await this.isElementPresent(this.patientAgeInput)) await this.enterText(this.patientAgeInput, age);
  }
}

export class WebScreeningResultsPage extends WebBasePage {
  public diagnosisResult = By.css('.diagnosis-label, flt-semantics[aria-label*="Diagnosis"]');
  public confidenceBadge = By.css('.confidence-badge, flt-semantics[aria-label*="Confidence"]');
  public downloadPdfBtn = By.css('button, flt-semantics[aria-label*="Download Report"]');
  public findSpecialistsBtn = By.css('button, flt-semantics[aria-label*="Specialist"]');

  constructor(driver: WebDriver) {
    super(driver);
  }
}

export class WebScreeningHistoryPage extends WebBasePage {
  public historyRecords = By.css('.history-item, flt-semantics[aria-label*="Screening"]');
  public filterDropdown = By.css('select, flt-semantics[aria-label*="Filter"]');

  constructor(driver: WebDriver) {
    super(driver);
  }
}

export class WebProfilePage extends WebBasePage {
  public nameField = By.css('input[aria-label*="Full Name"]');
  public emailField = By.css('input[aria-label*="Email Address"]');
  public phoneField = By.css('input[aria-label*="Phone Number"]');
  public saveChangesBtn = By.css('button, flt-semantics[aria-label*="Save Changes"]');
  public changePasswordBtn = By.css('button, flt-semantics[aria-label*="Change Password"]');
  public logoutBtn = By.css('button, flt-semantics[aria-label*="Log Out"]');

  constructor(driver: WebDriver) {
    super(driver);
  }
}
