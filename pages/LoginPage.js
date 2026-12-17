import { BasePage } from './BasePage.js';
import { timeouts } from '../config/timeouts.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.emailInput    = page.getByRole('textbox', { name: 'Email address' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.signInButton  = page.getByRole('button', { name: 'Sign in' });
    this.errorMessage  = page.getByText('Sign in failed. Please try again.');
    this.heading       = page.getByRole('heading', { name: 'Sign in' });
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot your password?' });
    this.buildInfo     = page
      .locator('p.text-muted-foreground')
      .filter({ hasText: /Version\s+\S+\s+\(build\s+[0-9a-f]+\)/i });
  }

  async open() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.emailInput.waitFor({ state: 'visible', timeout: timeouts.navigation });
  }

  // Blank values are skipped, so you can test empty fields
  async login(email, password) {
    if (email)    await this.emailInput.fill(email);
    if (password) await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  async goToForgotPassword() {
    await this.forgotPasswordLink.click();
  }

  // Parses "Version QA (build c972b1a) · QA"
  async getBuildDetails() {
    await this.buildInfo.waitFor({ state: 'visible' });
    const text = (await this.buildInfo.textContent())?.replace(/\s+/g, ' ').trim() ?? '';
    const match = text.match(/Version\s+(\S+)\s+\(build\s+([0-9a-f]+)\)\s*[·•\-]\s*(\S+)/i);
    return {
      fullText: text,
      version: match?.[1],     // "QA"
      build: match?.[2],       // "c972b1a"
      environment: match?.[3], // "QA"
    };
  }
}