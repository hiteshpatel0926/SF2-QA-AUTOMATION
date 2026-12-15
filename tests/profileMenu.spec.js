import { test, expect } from "../fixtures/baseTest.js";
import { env } from "../config/env.js";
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
    await expect(page).toHaveURL(patientsPage.urlPattern, { timeout: 30000 });
    await expect(patientsPage.heading).toBeVisible({ timeout: 30000 });
  });

  test("PM_001 - Profile button shows signed-in user's name @smoke", async ({ profileMenu }) => {
    await allure.severity("normal");
    await allure.parameter("Display Name", env.displayName);
    await expect(profileMenu.profileButton).toBeVisible();
  });

  test("PM_002 - Profile menu shows all expected options @smoke", async ({ profileMenu }) => {
    await allure.severity("critical");
    await profileMenu.open();
    await expect(profileMenu.menu).toBeVisible();

    for (const option of profileMenuOptions) {
      await expect(profileMenu.menuItem(option), `Missing menu option "${option}"`).toBeVisible();
    }
    await expect(profileMenu.menuItems).toHaveCount(profileMenuOptions.length);
  });

  test("PM_003 - Positive: Log Out returns to Sign In page @smoke", async ({
    profileMenu,
    loginPage,
  }) => {
    await allure.severity("critical");
    await profileMenu.logOut();
    await expect(loginPage.signInButton).toBeVisible({ timeout: 30000 });
    await expect(loginPage.emailInput).toBeVisible();
  });
});
