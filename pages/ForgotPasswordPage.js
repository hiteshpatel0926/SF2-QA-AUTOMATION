import { BasePage } from './BasePage.js';

export class ForgotPasswordPage extends BasePage {
  constructor(page) {
    super(page);
    this.urlPattern = /\/forgot-password$/;

    this.heading             = page.getByRole('heading', { name: 'Forgot password?' });
    this.emailInput          = page.locator('#email');
    this.sendResetLinkButton = page.getByRole('button', { name: 'Send reset link' });
    this.backToSignInLink    = page.getByRole('link', { name: 'Back to sign in' });
    this.validationMessage   = page.getByText(
      'Valid email address between 3 and 72 characters is required (email)'
    );
    this.confirmationHeading = page.getByRole('heading', { name: 'Check your email' });
  }

  // Blank value is skipped, so you can test an empty field
  async requestResetLink(email) {
    if (email) await this.emailInput.fill(email);
    await this.sendResetLinkButton.click();
  }

  // Browser's built-in validation text for the email field ('' if valid, or if the form
  // skips browser validation with novalidate, so the browser would not block submit)
  async emailBrowserValidationMessage() {
    return this.emailInput.evaluate((el) => (el.form && el.form.noValidate ? '' : el.validationMessage));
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
