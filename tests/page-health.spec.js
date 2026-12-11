const { test, expect } = require('../fixtures/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const { invalid } = require('../test-data/portfolio.data');

/**
 * Negative and robustness checks for the page as a whole.
 * Each test sets up its own state, so they run in parallel and in any order.
 */
test.describe('Page health (negative scenarios)', () => {
  test('an unknown path returns 404 instead of the portfolio', async ({ page }) => {
    const response = await page.goto(invalid.path);
    expect(response, 'navigation should return a response').not.toBeNull();
    expect(response.status()).toBe(invalid.notFoundStatus);
    await expect(new HomePage(page).nav.root).toHaveCount(0);
  });

  test('page loads without uncaught JavaScript errors or failed same-origin requests', async ({ page, baseURL }) => {
    const pageErrors = [];
    const failedRequests = [];
    const origin = new URL(baseURL).origin;

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.url().startsWith(origin) && res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
    });

    await new HomePage(page).open();
    await page.waitForLoadState('load');

    expect(pageErrors, 'uncaught JS errors').toEqual([]);
    expect(failedRequests, 'same-origin requests with 4xx/5xx').toEqual([]);
  });

  test('no in-page link points to a missing section', async ({ homePage }) => {
    expect(await homePage.brokenInPageLinks()).toEqual([]);
  });

  test('no link opens a new tab without rel="noopener"', async ({ homePage }) => {
    expect(await homePage.newTabLinksWithoutNoopener()).toEqual([]);
  });
});
