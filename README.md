# Portfolio Playwright Framework

UI automation for **https://vpesaru-test.github.io/Portfolio/** built with Playwright Test (JavaScript).
It covers the **top navigation bar** and the **contact details**.

## Prerequisites

- Node.js 18 or newer (`node -v`)
- npm

## Setup

```bash
cd portfolio-playwright-framework
npm install              # installs @playwright/test
npx playwright install chromium   # only Chromium is enabled for now
```

## Run the tests

| Command | What it does |
|---|---|
| `npm test` | All tests on Chromium (Firefox and WebKit are commented out in `playwright.config.js`) |
| `npm run test:chromium` | All tests on Chromium only (fastest) |
| `npm run test:headed` | Chromium with a visible browser |
| `npm run test:nav` | Only the nav bar suite |
| `npm run test:contact` | Only the contact details suite |
| `npm run test:smoke` | Only tests tagged `@smoke` |
| `npm run test:ui` | Playwright UI mode (watch, time-travel debugging) |
| `npm run test:debug` | Step through with the Playwright Inspector |
| `npm run report` | Open the last HTML report |

Run against another environment without editing code:

```bash
BASE_URL=https://staging.example.com/ npm test            # macOS / Linux
$env:BASE_URL="https://staging.example.com/"; npm test    # Windows PowerShell
```

## Project structure

```
portfolio-playwright-framework/
├── playwright.config.js        # baseURL, browsers, reporters (list + HTML), trace/screenshot/video on failure
├── fixtures/
│   └── test-fixtures.js        # extends `test` with a ready-to-use `homePage` fixture
├── pages/                      # Page Object Model
│   ├── BasePage.js             # shared helpers (goto, scrollY, scrollToBottom, currentHash)
│   ├── HomePage.js             # single-page site: composes the components below
│   └── components/
│       ├── NavBar.js           # fixed top nav: logo + links
│       └── ContactDetails.js   # hero contact strip (#contact) + footer contact block
├── test-data/
│   └── portfolio.data.js       # expected nav links, section headings and contact values
└── tests/
    ├── navbar.spec.js
    ├── contact.spec.js
    └── page-health.spec.js     # negative / robustness checks for the whole page
```

## What is covered

**Top nav bar (`tests/navbar.spec.js`)**
- Page title, nav visible and fixed at the top
- Logo text and `href="#"`
- Exactly 5 links in order: Experience, Skills, Certs, Education, Contact
- Each link is visible, enabled and has the right `href`
- Clicking each link updates the URL hash and scrolls its section (and heading) into the viewport
- Every target section exists
- Nav stays visible after scrolling; logo returns to the top
- Negative: an unknown hash keeps the page at the top with the nav intact; link lookup is exact (partial or wrong-case names match nothing)

**Contact details (`tests/contact.spec.js`)**
- Hero contact strip has 3 items: phone `(737) 235-6759`, location `United States`, LinkedIn
- Phone format check (10-digit US number)
- LinkedIn link text, URL, `target="_blank"` and `rel="noopener"`
- "Get In Touch" button scrolls to the contact strip
- Footer phone `tel:` link and footer LinkedIn link
- Hero and footer contact details match each other
- Negative: clicking LinkedIn opens a new tab and leaves the portfolio open (LinkedIn is stubbed, never hit)

**Page health (`tests/page-health.spec.js`)**
- An unknown path returns 404, not the portfolio
- No uncaught JS errors and no failed same-origin requests on load
- No in-page `#link` points to a missing section
- No `target="_blank"` link is missing `rel="noopener"`

## Conventions

- Import `test`/`expect` from `fixtures/test-fixtures.js`, not from `@playwright/test`, to get the `homePage` fixture.
- Locators live in page objects only; specs read like test cases.
- Locate by ARIA role (`getByRole`) or text pattern, never by CSS class. The site has no `data-testid` attributes yet; the only id locator is `#contact`, the anchor the nav targets. If test ids are added to the site, switch to `getByTestId`.
- Expected values live in `test-data/`; when the site content changes, update one file.
- Prefer web-first assertions (`toBeVisible`, `toHaveText`, `toBeInViewport`) over manual waits.
- Tag fast, critical tests with `@smoke` in the title.

## Adding a test

```js
const { test, expect } = require('../fixtures/test-fixtures');

test('my new check', async ({ homePage }) => {
  await homePage.nav.clickLink('Skills');
  await expect(homePage.sectionHeading('skills')).toBeVisible();
});
```

## Reports and debugging

- HTML report: `playwright-report/index.html` (`npm run report`)
- On failure, screenshots, videos and traces are saved in `test-results/`.
  Open a trace with `npx playwright show-trace test-results/<test>/trace.zip`.

## CI (optional)

`playwright.config.js` already switches to 2 retries and 2 workers when `CI=true`.
A minimal GitHub Actions job:

```yaml
- uses: actions/setup-node@v4
  with: { node-version: 20 }
- run: npm ci
- run: npx playwright install --with-deps
- run: npm test
```
