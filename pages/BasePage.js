/**
 * Shared behaviour for every page object.
 */
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /** Navigate relative to baseURL (playwright.config.js). */
  async goto(path = '') {
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  /** Current URL hash, e.g. "#skills". */
  async currentHash() {
    return this.page.evaluate(() => window.location.hash);
  }

  /** Vertical scroll position in px. */
  async scrollY() {
    return this.page.evaluate(() => window.scrollY);
  }

  async scrollToBottom() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }
}

module.exports = { BasePage };
