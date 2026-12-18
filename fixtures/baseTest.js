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