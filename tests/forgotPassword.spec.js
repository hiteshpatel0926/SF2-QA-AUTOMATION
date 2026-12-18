import { test, expect } from "../fixtures/baseTest.js";
import { resetRequestScenarios, invalidEmailScenarios } from "../test-data/forgotPasswordData.js";
import * as allure from "allure-js-commons";
import { timeouts } from "../config/timeouts.js";

test.describe("Forgot Password - SF2 QA", () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic("SF2 Application");
    await allure.feature("Authentication");
    await allure.story("Forgot Password");
    await loginPage.open();
  });

  test("FP_001 - Forgot Password link is shown on Sign In page @smoke", async ({ loginPage }) => {
    await allure.severity("critical");
    await expect(loginPage.forgotPasswordLink).toBeVisible({ timeout: timeouts.serverResponse });
    await expect(loginPage.forgotPasswordLink).toBeEnabled({ timeout: timeouts.serverResponse });
  });

  test("FP_002 - Forgot Password link opens Forgot Password page @smoke", async ({
    loginPage,
    forgotPasswordPage,
    page,
  }) => {
    await allure.severity("critical");
    await loginPage.goToForgotPassword();
    await expect(page).toHaveURL(forgotPasswordPage.urlPattern);
    await expect(forgotPasswordPage.heading).toBeVisible({ timeout: timeouts.serverResponse });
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
        await expect(forgotPasswordPage.confirmationHeading).toBeVisible({ timeout: timeouts.serverResponse });
        await expect(forgotPasswordPage.confirmationMessage(data.email)).toBeVisible({ timeout: timeouts.serverResponse });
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

        // Validation may come from the app (message on the page) or from the browser
        // (required / type=email on the field blocks submit). Either is valid; record which.
        let shownBy = "none";
        let shownText = "";
        await expect
          .poll(
            async () => {
              if (await forgotPasswordPage.validationMessage.isVisible()) {
                shownBy = "app";
                shownText = (await forgotPasswordPage.validationMessage.textContent())?.trim() ?? "";
              } else {
                const browserText = await forgotPasswordPage.emailBrowserValidationMessage();
                if (browserText) {
                  shownBy = "browser";
                  shownText = browserText;
                }
              }
              return shownBy;
            },
            { message: "No validation shown for an invalid email", timeout: timeouts.serverResponse }
          )
          .not.toBe("none");
        await allure.parameter("Validation shown by", shownBy);
        await allure.parameter("Validation text", shownText);

        // The reset request must not have been accepted
        await expect(forgotPasswordPage.confirmationHeading).toBeHidden();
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
      await expect(loginPage.heading).toBeVisible({ timeout: timeouts.serverResponse });
    });
  });
});
