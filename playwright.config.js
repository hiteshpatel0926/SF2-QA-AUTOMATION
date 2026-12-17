// @ts-check
import { defineConfig, devices } from "@playwright/test";
import "dotenv/config"; // loads BASE_URL, APP_USERNAME, APP_PASSWORD from .env
import { timeouts } from "./config/timeouts.js"; // all timeouts live here

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: "./tests",
  /* Max time for one test (incl. hooks) - see config/timeouts.js */
  timeout: timeouts.test,
  /* Default max time for each expect() assertion */
  expect: { timeout: timeouts.expect },
  /* Run tests in files in parallel */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Limit parallel workers on CI */
  workers: process.env.CI ? 2 : undefined,
  /* HTML report + readable console output */
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    [
      "allure-playwright",
      {
        resultsDir: "allure-results",
        detail: true,
        suiteTitle: true,
        environmentInfo: {
          Application: "SF2",
          Environment: "QA",
          URL: process.env.BASE_URL,
          Browser: "Google Chrome",
          OS: process.platform,
        },
      },
    ],
  ],

  /* Shared settings for all projects */
  use: {
    /* https://qa.sf2.alopexhealth.com (from .env) - lets tests use page.goto('/') */
    baseURL: process.env.BASE_URL,
    navigationTimeout: timeouts.navigation, // page.goto
    actionTimeout: timeouts.action, // click, fill, waitFor
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    /* Uses Microsoft Edge already installed on Windows.
       Fixes "spawn EPERM" when company security blocks Playwright's bundled Chromium. */
    {
      name: "chrome",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
      grepInvert: /@account-state/,
      teardown: "chrome-account-state",
    },

    /* Tests that can temporarily block the shared QA account (wrong password, reset request).
       Runs as the teardown of "chrome": only after every "chrome" test has finished (pass or fail),
       so no valid sign-in follows them. */
    {
      name: "chrome-account-state",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
      grep: /@account-state/,
    },

    /* Alternative: installed Google Chrome */
    // {
    //   name: 'chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },

    /* Bundled browsers - enable only if IT allowlists the ms-playwright folder */
    // { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
  ],
});
