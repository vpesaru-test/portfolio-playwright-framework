const base = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');

/**
 * Custom fixtures: every test gets a `homePage` that is already opened.
 * Import { test, expect } from here instead of '@playwright/test'.
 */
const test = base.test.extend({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await homePage.open();
    await use(homePage);
  },
});

module.exports = { test, expect: base.expect };
