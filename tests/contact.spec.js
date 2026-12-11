const { test, expect } = require('../fixtures/test-fixtures');
const { ContactDetails } = require('../pages/components/ContactDetails');
const { contact } = require('../test-data/portfolio.data');

test.describe('Contact details', () => {
  test.describe('hero contact strip (#contact)', () => {
    test('contact strip is visible with three items @smoke', async ({ homePage }) => {
      await expect(homePage.contact.strip).toBeVisible();
      await expect(homePage.contact.items).toHaveCount(3);
    });

    test('shows the phone number @smoke', async ({ homePage }) => {
      await expect(homePage.contact.phone).toBeVisible();
      await expect(homePage.contact.phone).toHaveText(contact.phone);
    });

    test('phone number is a valid 10-digit US number', async ({ homePage }) => {
      const phone = await homePage.contact.phone.innerText();
      expect(phone).toMatch(/^\(\d{3}\) \d{3}-\d{4}$/);
      expect(ContactDetails.digits(phone)).toHaveLength(10);
    });

    test('shows the location', async ({ homePage }) => {
      await expect(homePage.contact.location).toBeVisible();
      await expect(homePage.contact.location).toHaveText(contact.location);
    });

    test('LinkedIn link has the right text and URL and opens in a new tab @smoke', async ({ homePage }) => {
      const { linkedIn } = homePage.contact;
      await expect(linkedIn).toBeVisible();
      await expect(linkedIn).toHaveText(contact.linkedInText);
      await expect(linkedIn).toHaveAttribute('href', contact.linkedInUrl);
      await expect(linkedIn).toHaveAttribute('target', '_blank');
      await expect(linkedIn).toHaveAttribute('rel', /noopener/);
    });

    test('clicking LinkedIn opens a new tab and leaves the portfolio open', async ({ homePage, context }) => {
      // Stub LinkedIn so the test never depends on (or hits) the real site.
      await context.route(/linkedin\.com/, (route) =>
        route.fulfill({ status: 200, contentType: 'text/html', body: '<title>LinkedIn stub</title>' }),
      );
      const portfolioUrl = homePage.page.url();

      const [popup] = await Promise.all([
        context.waitForEvent('page'),
        homePage.contact.linkedIn.click(),
      ]);

      await expect(popup).toHaveURL(/linkedin\.com\/in\//);
      await expect(homePage.page).toHaveURL(portfolioUrl);
      await popup.close();
    });

    test('"Get In Touch" button scrolls to the contact strip', async ({ homePage }) => {
      await homePage.nav.clickLink('Education'); // move away first so the scroll back is observable
      await homePage.contact.getInTouchButton.scrollIntoViewIfNeeded();
      await homePage.contact.getInTouchButton.click();

      await expect(homePage.page).toHaveURL(/#contact$/);
      await expect(homePage.contact.strip).toBeInViewport();
    });
  });

  test.describe('footer contact block', () => {
    test('footer phone link is visible and dials the right number', async ({ homePage }) => {
      const { footerPhone } = homePage.contact;
      await footerPhone.scrollIntoViewIfNeeded();
      await expect(footerPhone).toBeVisible();
      await expect(footerPhone).toHaveText(contact.phone);
      await expect(footerPhone).toHaveAttribute('href', contact.phoneHref);
    });

    test('footer LinkedIn link is visible and points to the profile', async ({ homePage }) => {
      const { footerLinkedIn } = homePage.contact;
      await footerLinkedIn.scrollIntoViewIfNeeded();
      await expect(footerLinkedIn).toBeVisible();
      await expect(footerLinkedIn).toHaveText(contact.linkedInText);
      await expect(footerLinkedIn).toHaveAttribute('href', contact.linkedInUrl);
      await expect(footerLinkedIn).toHaveAttribute('target', '_blank');
    });
  });

  test('hero and footer show the same contact details', async ({ homePage }) => {
    const { contact: c } = homePage;
    const heroPhone = await c.phone.innerText();
    const footerPhone = await c.footerPhone.innerText();
    const footerTel = await c.footerPhone.getAttribute('href');

    expect(footerPhone).toBe(heroPhone);
    expect(ContactDetails.digits(footerTel)).toBe(ContactDetails.digits(heroPhone));
    expect(await c.footerLinkedIn.getAttribute('href')).toBe(await c.linkedIn.getAttribute('href'));
  });
});
