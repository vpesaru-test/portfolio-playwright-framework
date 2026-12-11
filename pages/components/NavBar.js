const { brand } = require('../../test-data/portfolio.data');

/**
 * Top navigation bar component (fixed header).
 * Locators use ARIA roles: <nav> is "navigation", <ul> is "list", <a href> is "link".
 */
class NavBar {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.root = page.getByRole('navigation');
    this.logo = this.root.getByRole('link', { name: brand.name, exact: true });
    this.linkList = this.root.getByRole('list');
    this.links = this.linkList.getByRole('link');
  }

  /** @param {string} text visible link text, e.g. "Skills" */
  link(text) {
    return this.linkList.getByRole('link', { name: text, exact: true });
  }

  async clickLink(text) {
    await this.link(text).click();
  }

  /** Source text of each link (textContent), unaffected by CSS text-transform. */
  async linkTexts() {
    return (await this.links.allTextContents()).map((t) => t.trim());
  }

  async cssPosition() {
    return this.root.evaluate((el) => getComputedStyle(el).position);
  }
}

module.exports = { NavBar };
