import { test, expect } from "../fixtures/baseTest.js";
import { env } from "../config/env.js";
import { timeouts } from "../config/timeouts.js";
import { profileMenuOptions } from "../test-data/profileMenuData.js";
import * as allure from "allure-js-commons";

test.describe("Profile Menu - SF2 QA", () => {
  test.skip(!env.displayName, "APP_DISPLAY_NAME not set in .env");

  test.beforeEach(async ({ loginPage, patientsPage, page }) => {
    await allure.epic("SF2 Application");
    await allure.feature("Profile Menu");
    await allure.story("Profile Menu and Log Out");
    await loginPage.open();
    await loginPage.login(env.username, env.password);
    // Patients page or sign-in error, whichever comes first (fails fast if the app rejects the login)
    await expect(patientsPage.heading.or(loginPage.errorMessage)).toBeVisible({ timeout: timeouts.serverResponse });
    expect(await loginPage.errorMessage.isVisible(), 'App rejected valid credentials: "Sign in failed. Please try again." was shown').toBe(false);
    await expect(page).toHaveURL(patientsPage.urlPattern);
  });

  // One sign-in: each check is a step, Log Out is the final step
  test("PM_001 - Positive: Profile menu options and Log Out @smoke", async ({
    profileMenu,
    loginPage,
  }) => {
    await allure.severity("critical");
    await allure.parameter("Display Name", env.displayName);

    await test.step("Profile button shows signed-in user's name", async () => {
      await expect(profileMenu.profileButton).toBeVisible();
    });

    await test.step("Profile menu shows all expected options", async () => {
      await profileMenu.open();
      await expect(profileMenu.menu).toBeVisible({ timeout: timeouts.serverResponse });
      for (const option of profileMenuOptions) {
        await expect(profileMenu.menuItem(option), `Missing menu option "${option}"`).toBeVisible();
      }
      await expect(profileMenu.menuItems).toHaveCount(profileMenuOptions.length);
    });

    await test.step("Log Out returns to Sign In page", async () => {
      await profileMenu.clickLogOut();
      await expect(loginPage.signInButton).toBeVisible({ timeout: timeouts.serverResponse });
      await expect(loginPage.emailInput).toBeVisible({ timeout: timeouts.serverResponse });
    });
  });
});
