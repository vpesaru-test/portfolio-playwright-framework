const { BasePage } = require('./BasePage');
const { NavBar } = require('./components/NavBar');
const { ContactDetails } = require('./components/ContactDetails');

/**
 * The portfolio is a single page, so HomePage composes its components.
 */
class HomePage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.nav = new NavBar(page);
    this.contact = new ContactDetails(page);
  }

  /** @param {string} id section id without "#" */
  section(id) {
    return this.page.locator(`#${id}`);
  }

  /** @param {string} id */
  sectionHeading(id) {
    return this.section(id).getByRole('heading', { level: 2 });
  }

  /**
   * In-page links ("#id") whose target element is missing. An empty array means none are broken.
   * href="#" (back to top) is valid and ignored.
   * @returns {Promise<string[]>}
   */
  async brokenInPageLinks() {
    return this.page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')]
        .map((a) => a.getAttribute('href'))
        .filter((href) => href !== '#' && !document.getElementById(decodeURIComponent(href.slice(1)))),
    );
  }

  /**
   * Links that open a new tab without rel="noopener" (reverse-tabnabbing risk).
   * @returns {Promise<string[]>}
   */
  async newTabLinksWithoutNoopener() {
    return this.page.evaluate(() =>
      [...document.querySelectorAll('a[target="_blank"]')]
        .filter((a) => !/\bnoopener\b|\bnoreferrer\b/.test(a.getAttribute('rel') || ''))
        .map((a) => a.getAttribute('href')),
    );
  }

  /** @param {string} [path] optional path or hash relative to baseURL */
  async open(path = '') {
    await this.goto(path);
    await this.nav.root.waitFor({ state: 'visible' });
  }
}

module.exports = { HomePage };
