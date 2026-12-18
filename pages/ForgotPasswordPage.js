import { BasePage } from './BasePage.js';

export class ForgotPasswordPage extends BasePage {
  constructor(page) {
    super(page);
    this.urlPattern = /\/forgot-password$/;

    this.heading             = page.getByRole('heading', { name: 'Forgot password?' });
    this.emailInput          = page.locator('#email');
    this.sendResetLinkButton = page.getByRole('button', { name: 'Send reset link' });
    this.backToSignInLink    = page.getByRole('link', { name: 'Back to sign in' });
    this.confirmationHeading = page.getByRole('heading', { name: 'Check your email' });
  }

  // Blank value is skipped, so you can test an empty field
  async requestResetLink(email) {
    if (email) await this.emailInput.fill(email);
    await this.sendResetLinkButton.click();
  }

  // Inline validation message under the email field (the app renders it twice: take a visible one)
  validationMessage(text) {
    return this.page.getByText(text, { exact: true }).filter({ visible: true }).first();
  }

  async backToSignIn() {
    await this.backToSignInLink.click();
  }

  // Message shown after submit; it echoes the submitted email
  confirmationMessage(email) {
    return this.page.getByText(
      `If an account exists for ${email}, you will receive a password reset link shortly.`
    );
  }
}
