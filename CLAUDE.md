# SF2 QA Automation — Project Guide

UI test automation for **SF2 (Alopex Health)**, QA environment: `https://qa.sf2.alopexhealth.com`.
Stack: **Playwright Test (JavaScript, ESM `import` syntax)** + **Allure 3** reporting + `dotenv`.
The owner builds this framework from scratch with best practices — keep new code consistent with the patterns below.

## Layout

```
config/env.js          # reads .env via dotenv; required() throws on a missing var; exports `env`
config/timeouts.js     # ALL timeouts (test, expect, action, navigation, serverResponse) x TIMEOUT_MULTIPLIER
fixtures/baseTest.js   # page-object fixtures + auto `signOutAfterTest` (logs out after every test) and
                       # auto `failureDiagnostics` (on failure: URL, HTTP errors, ARIA snapshot to log + report); re-exports `expect`
pages/                 # Page Object Model
  BasePage.js          #   shared: constructor(page), navigate(path), getTitle()
  LoginPage.js         #   locators + open(), login(email, pw) -> sign-in API response (waits out HTTP 429), goToForgotPassword(), getBuildDetails()
  ForgotPasswordPage.js #  requestResetLink(email), backToSignIn(), confirmationMessage(email)
  PatientsPage.js      #   expectedTitle 'Alopex Health | Patients', urlPattern /patients/, heading
  components/          #   shared UI parts present on many pages (extend BasePage too)
    ProfileMenu.js     #     header profile button + menu: open(), menuItem(name), clickLogOut(), logOut(), logOutIfSignedIn()
test-data/             # data-driven scenarios (loginData, forgotPasswordData, profileMenuData)
tests/*.spec.js        # specs (login, buildInfo, forgotPassword, profileMenu)
playwright.config.js   # projects "chrome" then "chrome-account-state" (both installed Google Chrome)
allurerc.mjs           # Allure 3 report config (awesome plugin, output ./allure-report)
.github/workflows/playwright.yml  # CI on push/PR to main/master
```

## Environment variables (`.env`, git-ignored)

| Var | Purpose |
|---|---|
| `BASE_URL` | App URL; used as Playwright `baseURL` so tests call `page.goto('/')` |
| `APP_USERNAME` / `APP_PASSWORD` | Valid login credentials (required) |
| `EXPECTED_BUILD` | Optional; regression test compares deployed build hash, skips if unset |
| `APP_DISPLAY_NAME` | Optional; user's name on the header profile button; profile menu tests skip if unset |
| `TIMEOUT_MULTIPLIER` | Optional; scales every timeout in `config/timeouts.js` (e.g. `1.5` when QA is slow). Default `1` |

Never hard-code credentials or URLs — always go through `env` from `config/env.js`.

## Conventions (follow these when adding code)

- **Page objects**: one class per page in `pages/`, `extends BasePage`, locators defined as
  properties in the constructor, actions as `async` methods. No assertions inside page objects
  (they return data/locators; specs assert).
- **Locators**: prefer user-facing locators — `getByRole(..., { name })`, `getByText`, `getByLabel`.
  Fall back to CSS + `.filter({ hasText })` only when needed.
- **Fixtures**: every new page object is registered in `fixtures/baseTest.js`
  (`newPage: async ({ page }, use) => use(new NewPage(page))`).
- **Specs**: import `{ test, expect }` from `../fixtures/baseTest.js` (never directly from
  `@playwright/test`). Use `test.describe("<Feature> - SF2 QA")` and a `beforeEach` that sets
  Allure `epic("SF2 Application")`, `feature(...)`, `story(...)` and opens the page.
- **Test names**: prefix `Positive:` / `Negative:` where it fits; tag with `@smoke` or
  `@regression` in the title (run via `--grep`).
- **Allure**: `import * as allure from "allure-js-commons"`; set `allure.severity(...)`
  (critical / normal / trivial) per test; use `allure.parameter` / `allure.attachment` for
  useful run data.
- **Data-driven tests**: put scenarios in `test-data/*.js` as arrays of `{ title, ...fields }`
  and loop `for (const data of scenarios) test(...)`.
- **Steps**: for a user journey that needs one sign-in (e.g. check menu, then log out), use one
  test with `test.step(...)` per check instead of repeating the login in several tests.
- **Waits**: rely on web-first assertions (`await expect(locator).toBeVisible()`) and
  `locator.waitFor()`; no fixed `waitForTimeout`.
- **Sign-in rate limit**: QA allows **5 sign-in attempts per ~60s** (`POST /auth/login` → HTTP 429
  `Too Many Requests`, body `issue[0].diagnostics._msBeforeNext`). The UI shows the same
  "Sign in failed" for 429 as for wrong credentials. Always sign in through `loginPage.login()`: it
  waits the time the server asks for and retries (up to `timeouts.signInThrottle`), and returns the
  final API response. Specs assert on it: negative → `status` not 429; positive → `ok()`.
- **Account-state ordering**: tests that change the shared account's state on `APP_USERNAME`
  (wrong password, reset request) are tagged `@account-state` and run last in the
  `chrome-account-state` project. Never add a valid sign-in to an `@account-state` test.
- **Sessions**: never leave a session open on the shared account. The auto fixture
  `signOutAfterTest` logs out after every test (pass or fail) when still signed in; don't remove it.
- **Field validation**: keep each scenario's exact expected message in `test-data` (`message`) and
  assert it is visible, plus that the request was not accepted (see FP_005/FP_006). The app renders
  inline messages twice, so page objects use `.filter({ visible: true }).first()`.
- **Diagnostics**: on failure, `failureDiagnostics` prints the URL, HTTP errors (≥400) and an ARIA
  snapshot to the CI log. Read it first; CI artifacts are not needed to find the cause.
- **Timeouts**: never hard-code numbers. Import `{ timeouts }` from `config/timeouts.js`.
  Checks on an already-loaded page use the default (no option). Waits that follow a backend round
  trip (sign-in redirect, form submit, log out, page change) use `{ timeout: timeouts.serverResponse }`.
  To tune for a slow environment, change `TIMEOUT_MULTIPLIER`, not the specs.

## Config highlights

- Timeouts (from `config/timeouts.js`, x `TIMEOUT_MULTIPLIER`): test 150s, expect 15s, action 20s,
  navigation 60s, serverResponse 60s, requestStart 5s, signInThrottle 90s.
- `fullyParallel: false`; CI: `retries: 2`, `workers: 2`, `forbidOnly`.
- Artifacts: trace on first retry, screenshot only on failure, video retained on failure.
- Reporters: `list`, `html` (never auto-open), `allure-playwright` (→ `allure-results/`).
- Projects: `chrome` runs everything not tagged `@account-state`; `chrome-account-state` runs the
  `@account-state` tests as the **teardown** of `chrome`, so it always runs last, even when a
  `chrome` test fails. It also runs with `--grep` / `--project=chrome` (teardown is never filtered
  out), so a `@smoke` run includes both `@account-state` tests. Both use installed Google Chrome (company security blocks bundled Chromium on
  Windows — "spawn EPERM"); bundled chromium/firefox/webkit projects are commented out.

## Commands

```bash
npm test                 # all tests
npm run test:smoke       # @smoke
npm run test:regression  # @regression
npm run test:headed | test:ui | test:chrome
npm run report           # Playwright HTML report
npm run test:allure      # clean → run chrome → generate + open Allure report
npm run codegen
```

## CI (`.github/workflows/playwright.yml`)

- Runs on push/PR to `main`/`master`, Ubuntu, Node LTS, `npm ci`.
- `concurrency: qa-shared-account`: one run at a time (others queue), since all runs share one QA account.
- Installs Google Chrome via `npx playwright install --with-deps chrome` (matches `channel: 'chrome'`).
- Needs repo **secrets** `BASE_URL`, `APP_USERNAME`, `APP_PASSWORD`; optional repo **variables**
  `EXPECTED_BUILD`, `APP_DISPLAY_NAME`, `TIMEOUT_MULTIPLIER`.
- Uploads artifacts: `playwright-report`, `allure-results`, `allure-report` (30 days).

## Known gaps / TODO

- `package.json` has `"type": "commonjs"` while sources use ESM `import` (works because
  Playwright transpiles; consider `"type": "module"` for consistency).
- Comment in `playwright.config.js` mentions Edge but the project uses Google Chrome.
