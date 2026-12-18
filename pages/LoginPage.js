import { BasePage } from './BasePage.js';
import { timeouts } from '../config/timeouts.js';

const isSignInRequest = (request) =>
  request.method() === 'POST' && new URL(request.url()).pathname.endsWith('/auth/login');

// How long the server asks us to wait after HTTP 429 (Retry-After header, else the rate limiter's
// _msBeforeNext in the response body), plus 1s margin. Falls back to 60s.
async function retryAfterMs(response) {
  const header = Number(response.headers()['retry-after']);
  if (header > 0) return header * 1000 + 1000;
  try {
    const body = await response.json();
    const details = JSON.parse(body?.issue?.[0]?.diagnostics ?? '{}');
    if (details._msBeforeNext > 0) return details._msBeforeNext + 1000;
  } catch {
    // body not in the expected format
  }
  return 60_000;
}

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.emailInput    = page.getByRole('textbox', { name: 'Email address' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.signInButton  = page.getByRole('button', { name: 'Sign in' });
    this.errorMessage  = page.getByText('Sign in failed. Please try again.');
    this.closeNotificationButtons = page.getByRole('button', { name: 'Close notification' });
    this.throttleWaitsMs = []; // back-off waits taken by the last login() call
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

  // Fills the form and clicks Sign in. Blank values are skipped, so you can test empty fields.
  // QA rate-limits sign-in (5 attempts / ~60s). On HTTP 429 this waits the time the server asks for
  // and submits again, so tests check the real answer, not the rate limiter.
  // Returns the final sign-in API response, or null if the form sent no request.
  async login(email, password) {
    if (email)    await this.emailInput.fill(email);
    if (password) await this.passwordInput.fill(password);
    this.throttleWaitsMs = [];
    const deadline = Date.now() + timeouts.signInThrottle;
    for (;;) {
      const requestStarted = this.page
        .waitForRequest(isSignInRequest, { timeout: timeouts.requestStart })
        .catch(() => null);
      await this.signInButton.click();
      const request = await requestStarted;
      if (!request) return null; // client-side validation stopped the submit
      const response = await request.response();
      if (!response || response.status() !== 429) return response;

      const waitMs = await retryAfterMs(response);
      if (Date.now() + waitMs > deadline) return response; // give up: caller sees the 429
      this.throttleWaitsMs.push(waitMs);
      await this.dismissNotifications();
      // Server-directed back-off (HTTP 429 says how long to wait), not a guessed delay
      await this.page.waitForTimeout(waitMs);
    }
  }

  // Closes any "Sign in failed" toasts so the next attempt starts clean
  async dismissNotifications() {
    for (const button of await this.closeNotificationButtons.all()) {
      await button.click().catch(() => {});
    }
    await this.errorMessage.first().waitFor({ state: 'hidden', timeout: timeouts.action }).catch(() => {});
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