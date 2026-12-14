import { test, expect } from "../fixtures/baseTest.js";
import * as allure from "allure-js-commons";

test.describe("Build Verification - SF2 QA", () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic("SF2 Application");
    await allure.feature("Build Verification");
    await allure.story("QA Build Info");
    await loginPage.open();
  });

  test("Build info is displayed on Sign In page @smoke", async ({ loginPage }) => {
    await allure.severity("critical");
    await expect(loginPage.buildInfo).toBeVisible();
  });

  test("Build info shows QA environment and valid build hash @smoke", async ({ loginPage }) => {
    await allure.severity("critical");
    const details = await loginPage.getBuildDetails();

    // Record the build in the report so every run shows which build was tested
    test.info().annotations.push({ type: "Build", description: details.fullText });
    await allure.parameter("Build Text", details.fullText);
    await allure.parameter("Build Hash", details.build ?? "not found");
    await allure.attachment("Build Info", details.fullText, "text/plain");

    expect(details.version, `Unexpected text: "${details.fullText}"`).toBe("QA");
    expect(details.environment).toBe("QA");
    expect(details.build).toMatch(/^[0-9a-f]{7,40}$/i);
  });

  test("Deployed build matches EXPECTED_BUILD @regression", async ({ loginPage }) => {
    await allure.severity("normal");
    const expectedBuild = process.env.EXPECTED_BUILD;
    test.skip(!expectedBuild, "EXPECTED_BUILD not set in .env");

    const details = await loginPage.getBuildDetails();
    await allure.parameter("Expected Build", expectedBuild);
    await allure.parameter("Actual Build", details.build ?? "not found");

    expect(details.build).toBe(expectedBuild);
  });
});