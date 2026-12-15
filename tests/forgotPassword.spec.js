import { test, expect } from "../fixtures/baseTest.js";
import { resetRequestScenarios, invalidEmailScenarios } from "../test-data/forgotPasswordData.js";
import * as allure from "allure-js-commons";

test.describe("Forgot Password - SF2 QA", () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic("SF2 Application");
    await allure.feature("Authentication");
    await allure.story("Forgot Password");
    await loginPage.open();
  });

  test("FP_001 - Forgot Password link is shown on Sign In page @smoke", async ({ loginPage }) => {
    await allure.severity("critical");
    await expect(loginPage.forgotPasswordLink).toBeVisible({ timeout: 30000 });
    await expect(loginPage.forgotPasswordLink).toBeEnabled({ timeout: 30000 });
  });

  test("FP_002 - Forgot Password link opens Forgot Password page @smoke", async ({
    loginPage,
    forgotPasswordPage,
    page,
  }) => {
    await allure.severity("critical");
    await loginPage.goToForgotPassword();
    await expect(page).toHaveURL(forgotPasswordPage.urlPattern);
    await expect(forgotPasswordPage.heading).toBeVisible({ timeout: 30000 });
  });

  test.describe("On Forgot Password page", () => {
    test.beforeEach(async ({ loginPage, forgotPasswordPage, page }) => {
      await loginPage.goToForgotPassword();
      await expect(page).toHaveURL(forgotPasswordPage.urlPattern);
    });

    // ---------- Positive scenarios (data-driven) ----------
    for (const data of resetRequestScenarios) {
      test(`${data.id} - Positive: ${data.title} shows reset confirmation ${data.tag}`, async ({
        forgotPasswordPage,
      }) => {
        await allure.severity("critical");
        await forgotPasswordPage.requestResetLink(data.email);
        await expect(forgotPasswordPage.confirmationHeading).toBeVisible({ timeout: 50000 });
        await expect(forgotPasswordPage.confirmationMessage(data.email)).toBeVisible({ timeout: 50000 });
      });
    }

    // ---------- Negative scenarios (data-driven) ----------
    for (const data of invalidEmailScenarios) {
      test(`${data.id} - Negative: ${data.title} shows validation message @regression`, async ({
        forgotPasswordPage,
        page,
      }) => {
        await allure.severity("normal");
        await forgotPasswordPage.requestResetLink(data.email);
        await expect(forgotPasswordPage.validationMessage).toBeVisible({ timeout: 50000 });
        await expect(page).toHaveURL(forgotPasswordPage.urlPattern); // still on Forgot Password
      });
    }

    test("FP_007 - Back to sign in returns to Sign In page @regression", async ({
      forgotPasswordPage,
      loginPage,
      page,
    }) => {
      await allure.severity("normal");
      await forgotPasswordPage.backToSignIn();
      await expect(page).toHaveURL((url) => url.pathname === "/");
      await expect(loginPage.heading).toBeVisible({ timeout: 30000 });
    });
  });
});
