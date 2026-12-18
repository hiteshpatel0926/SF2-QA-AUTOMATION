import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { PatientsPage } from '../pages/PatientsPage.js';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage.js';
import { ProfileMenu } from '../pages/components/ProfileMenu.js';
import { env } from '../config/env.js';

export const test = base.extend({
  profileMenu: async ({ page }, use) => {
    await use(new ProfileMenu(page, env.displayName));
  },
  // Runs for every test: after the test, log out if still signed in (pass or fail),
  // so no test leaves an open session on the shared QA account.
  signOutAfterTest: [
    async ({ page }, use, testInfo) => {
      await use();
      const loggedOut = await new ProfileMenu(page, env.displayName).logOutIfSignedIn();
      if (loggedOut) testInfo.annotations.push({ type: 'cleanup', description: 'Logged out after test' });
    },
    { auto: true },
  ],
  // Runs for every test. On failure, prints and attaches what the page showed and any HTTP
  // errors the app received, so CI logs explain the failure without downloading artifacts.
  // Declared after signOutAfterTest so it tears down first (captures the page before logout).
  failureDiagnostics: [
    async ({ page }, use, testInfo) => {
      const httpErrors = [];
      const onResponse = async (response) => {
        if (response.status() < 400 || httpErrors.length >= 20) return;
        let body = '';
        try {
          body = (await response.text()).replace(/\s+/g, ' ').slice(0, 300);
        } catch {
          body = '(body unavailable)';
        }
        httpErrors.push(`${response.request().method()} ${new URL(response.url()).pathname} -> ${response.status()} ${body}`);
      };
      page.on('response', onResponse);
      await use();
      page.off('response', onResponse);

      if (testInfo.status === testInfo.expectedStatus || page.isClosed()) return;
      const snapshot = await page.locator('body').ariaSnapshot({ timeout: 5_000 }).catch(() => '(unavailable)');
      const report = [
        `URL: ${page.url()}`,
        '',
        'HTTP errors during test:',
        httpErrors.length ? httpErrors.join('\n') : '(none)',
        '',
        'Page (ARIA snapshot):',
        snapshot.slice(0, 4_000),
      ].join('\n');
      console.log(`\n----- Failure diagnostics: ${testInfo.title} -----\n${report}\n----- end diagnostics -----`);
      await testInfo.attach('failure-diagnostics', { body: report, contentType: 'text/plain' });
    },
    { auto: true },
  ],
  forgotPasswordPage: async ({ page }, use) => {
    await use(new ForgotPasswordPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  patientsPage: async ({ page }, use) => {
    await use(new PatientsPage(page));
  },
});

export { expect };