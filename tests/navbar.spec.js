const { test, expect } = require('../fixtures/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const { navLinks, brand, invalid } = require('../test-data/portfolio.data');

test.describe('Top navigation bar', () => {
  test('page loads with the expected title @smoke', async ({ homePage }) => {
    await expect(homePage.page).toHaveTitle(brand.pageTitle);
  });

  test('nav bar is visible and pinned to the top of the page @smoke', async ({ homePage }) => {
    const { nav } = homePage;
    await expect(nav.root).toBeVisible();
    expect(await nav.cssPosition()).toBe('fixed');

    const box = await nav.root.boundingBox();
    expect(box, 'nav should have a bounding box').not.toBeNull();
    expect(box.y).toBe(0);
  });

  test('brand logo shows the owner name and points to the top', async ({ homePage }) => {
    const { logo } = homePage.nav;
    await expect(logo).toBeVisible();
    await expect(logo).toHaveText(brand.name);
    await expect(logo).toHaveAttribute('href', brand.href);
  });

  test('nav shows exactly the expected links in order @smoke', async ({ homePage }) => {
    const { nav } = homePage;
    await expect(nav.links).toHaveCount(navLinks.length);
    // toHaveText compares textContent, so CSS uppercase on the links doesn't matter
    await expect(nav.links).toHaveText(navLinks.map((l) => l.text));
  });

  for (const item of navLinks) {
    test(`"${item.text}" link is visible, enabled and has href ${item.href}`, async ({ homePage }) => {
      const link = homePage.nav.link(item.text);
      await expect(link).toBeVisible();
      await expect(link).toBeEnabled();
      await expect(link).toHaveAttribute('href', item.href);
    });

    test(`clicking "${item.text}" scrolls to the ${item.sectionId} section`, async ({ homePage }) => {
      await homePage.nav.clickLink(item.text);

      await expect(homePage.page).toHaveURL(new RegExp(`${item.href}$`));
      const section = homePage.section(item.sectionId);
      await expect(section).toBeAttached();
      await expect(section).toBeInViewport();

      if (item.heading) {
        const heading = homePage.sectionHeading(item.sectionId);
        await expect(heading).toHaveText(item.heading);
        await expect(heading).toBeInViewport();
      }
    });
  }

  test('every nav target section exists on the page', async ({ homePage }) => {
    for (const item of navLinks) {
      await expect(homePage.section(item.sectionId), `#${item.sectionId} should exist`).toHaveCount(1);
    }
  });

  test('nav stays visible after scrolling to the bottom', async ({ homePage }) => {
    await homePage.scrollToBottom();
    await expect.poll(() => homePage.scrollY()).toBeGreaterThan(0);
    await expect(homePage.nav.root).toBeVisible();
    await expect(homePage.nav.root).toBeInViewport();
  });

  test('clicking the logo returns to the top of the page', async ({ homePage }) => {
    await homePage.nav.clickLink('Education');
    await expect.poll(() => homePage.scrollY()).toBeGreaterThan(0);

    await homePage.nav.logo.click();
    await expect.poll(() => homePage.scrollY()).toBe(0);
  });

  test.describe('negative scenarios', () => {
    test('opening an unknown hash keeps the page at the top with the nav intact', async ({ page }) => {
      const homePage = new HomePage(page);
      await homePage.open(invalid.hash);

      await expect(page).toHaveURL(new RegExp(`${invalid.hash}$`));
      await expect(homePage.section(invalid.hash.slice(1))).toHaveCount(0);
      expect(await homePage.scrollY()).toBe(0);
      await expect(homePage.nav.root).toBeVisible();
      await expect(homePage.nav.links).toHaveCount(navLinks.length);
    });

    test('link lookup is exact: a partial or wrong-case name matches nothing', async ({ homePage }) => {
      await expect(homePage.nav.link('Cert')).toHaveCount(0);
      await expect(homePage.nav.link('skills')).toHaveCount(0);
    });
  });
});
