import { test, expect } from "../fixtures/baseTest.js";
import { env } from "../config/env.js";
import { timeouts } from "../config/timeouts.js";
import { invalidLoginScenarios } from "../test-data/loginData.js";
import * as allure from 'allure-js-commons';

test.describe("Sign In - SF2 QA", () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic("SF2 Application");
    await allure.feature("Authentication");
    await allure.story("Sign In");
    await loginPage.open();
  });

  // ---------- Negative scenarios (data-driven) ----------
  for (const data of invalidLoginScenarios) {
    test(`Negative: ${data.title} @regression${data.tag ? ` ${data.tag}` : ""}`, async ({ loginPage }) => {
      await loginPage.login(data.email, data.password);
      await allure.severity("trivial");
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.signInButton).toBeVisible(); // still on sign-in page
    });
  }

  // Extra check for the blank case: fields stay empty
  test("Negative: Blank fields remain empty after submit @regression", async ({
    loginPage,
  }) => {
    await loginPage.login("", "");
    await allure.severity("normal");
    await expect(loginPage.emailInput).toBeEmpty();
    await expect(loginPage.passwordInput).toBeEmpty();
  });

  // ---------- Positive scenario ----------
  test("Positive: Valid email and password @smoke", async ({
    loginPage,
    patientsPage,
    page,
  }) => {
    await allure.severity("critical");
    await loginPage.login(env.username, env.password);
    // Wait for whichever comes first: the Patients page or the sign-in error.
    // If the app rejects the credentials, fail now with a clear message instead of timing out.
    await expect(patientsPage.heading.or(loginPage.errorMessage)).toBeVisible({ timeout: timeouts.serverResponse });
    expect(await loginPage.errorMessage.isVisible(), 'App rejected valid credentials: "Sign in failed. Please try again." was shown').toBe(false);
    await expect(page).toHaveURL(patientsPage.urlPattern);
    await expect(page).toHaveTitle(patientsPage.expectedTitle);
  });
});
