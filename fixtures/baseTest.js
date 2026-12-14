import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { PatientsPage } from '../pages/PatientsPage.js';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage.js';

export const test = base.extend({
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