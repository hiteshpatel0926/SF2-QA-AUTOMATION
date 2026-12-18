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
      const response = await loginPage.login(data.email, data.password);
      await allure.severity("trivial");
      // Rejected for the credentials, not because QA throttled the attempt
      expect(response?.status(), `Sign-in still rate-limited (HTTP 429) after waiting ${loginPage.throttleWaitsMs.length} time(s)`).not.toBe(429);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.signInButton).toBeVisible(); // still on sign-in page
    });
  }

  // Extra check for the blank case: fields stay empty
  test("Negative: Blank fields remain empty after submit @regression", async ({
    loginPage,
  }) => {
    const response = await loginPage.login("", "");
    await allure.severity("normal");
    expect(response?.status(), `Sign-in still rate-limited (HTTP 429) after waiting ${loginPage.throttleWaitsMs.length} time(s)`).not.toBe(429);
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
    const response = await loginPage.login(env.username, env.password);
    await allure.parameter("Sign-in rate-limit waits", String(loginPage.throttleWaitsMs.length));
    expect(response?.status(), `Sign-in still rate-limited (HTTP 429) after waiting ${loginPage.throttleWaitsMs.length} time(s)`).not.toBe(429);
    expect(response?.ok(), `Sign-in API rejected valid credentials (HTTP ${response?.status()})`).toBe(true);
    await expect(page).toHaveURL(patientsPage.urlPattern, { timeout: timeouts.serverResponse });
    await expect(page).toHaveTitle(patientsPage.expectedTitle);
  });
});
