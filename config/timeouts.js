import 'dotenv/config';

/*
 * Single source of truth for every timeout in the project.
 *
 * Timeouts are upper limits, not delays: a wait finishes as soon as the condition is met,
 * so a fast app still runs fast. A higher limit only costs time when the app is really stuck.
 *
 * TIMEOUT_MULTIPLIER (optional, .env or CI variable) scales all of them at once,
 * e.g. 1.5 when QA is slow, 0.5 for a quick local run. Default: 1.
 */
const parsed = Number(process.env.TIMEOUT_MULTIPLIER);
const multiplier = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
const scale = (ms) => Math.round(ms * multiplier);

export const timeouts = {
  multiplier,
  test: scale(150_000),          // whole test, including beforeEach (sign-in) and all waits
  expect: scale(15_000),         // default for expect() assertions on things already on the page
  action: scale(20_000),         // click, fill, locator.waitFor
  navigation: scale(60_000),     // page.goto and waiting for a page to finish loading
  serverResponse: scale(60_000), // waits for a backend round trip: sign-in redirect, form submit, log out
  requestStart: scale(5_000),    // how long a click may take to start its API request (else: no request sent)
  signInThrottle: scale(90_000), // max total wait when sign-in is rate-limited (HTTP 429) before giving up
};
