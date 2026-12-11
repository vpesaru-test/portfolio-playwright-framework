/**
 * Contact details: the contact strip in the hero (id="contact") and the footer contact block.
 *
 * The live site has no data-testid attributes, and the contact strip is a plain <div>,
 * so it is located by its id (the same anchor the "Contact" nav link targets).
 * Everything inside it is located by role or by text pattern, never by CSS class.
 * If data-testid attributes are added to the site later, swap these for getByTestId().
 */
const PHONE_PATTERN = /\(\d{3}\)\s?\d{3}-\d{4}/;
const LINKEDIN_PATTERN = /linkedin\.com/i;

class ContactDetails {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;

    // Hero contact strip (target of the "Contact" nav link)
    this.strip = page.locator('#contact');
    this.items = this.strip.locator(':scope > div'); // one child per contact item
    this.phone = this.strip.getByText(PHONE_PATTERN);
    this.linkedIn = this.strip.getByRole('link', { name: LINKEDIN_PATTERN });
    // The location is the item that is neither the phone nor the LinkedIn link.
    this.location = this.items
      .filter({ hasNot: page.getByRole('link') })
      .filter({ hasNotText: PHONE_PATTERN })
      .locator('span');

    // Footer contact block (<footer> has the "contentinfo" role)
    this.footer = page.getByRole('contentinfo');
    this.footerPhone = this.footer.getByRole('link', { name: PHONE_PATTERN });
    this.footerLinkedIn = this.footer.getByRole('link', { name: LINKEDIN_PATTERN });

    // Hero call-to-action that jumps to the contact strip
    this.getInTouchButton = page.getByRole('link', { name: 'Get In Touch' });
  }

  /** Strip everything but digits, e.g. "(737) 235-6759" -> "7372356759". */
  static digits(value) {
    return (value || '').replace(/\D/g, '');
  }
}

module.exports = { ContactDetails };
