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