// Run against a local build with APP_URL=http://localhost:4173 node scripts/capture-screenshots.js
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, devices } = require('playwright');

const baseURL = process.env.APP_URL || 'http://localhost:5173';
const promo = path.resolve(__dirname, '../promo');
const assets = path.resolve(__dirname, '../public');

async function open(browser, options, route) {
  const page = await browser.newPage({
    ...options,
    baseURL,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  page.setDefaultTimeout(6000);
  await page.route('https://cloud.umami.is/**', (route) => route.fulfill({ body: '' }));
  await page.goto(route);
  await page.getByRole('main').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function capture(browser, mobile) {
  const device = mobile ? 'mobile' : 'desktop';
  const page = await open(
    browser,
    mobile
      ? { ...devices['iPhone 12'], deviceScaleFactor: 2 }
      : { viewport: { width: 1366, height: 900 } },
    '/'
  );
  const button = (name) => page.getByRole('button', { name, exact: true });
  const search = page.getByRole('searchbox');
  const activate = (locator) => (mobile ? locator.tap() : locator.click());
  async function shot(name) {
    await page.mouse.move(0, 0);
    // Wait for native tap feedback to fade.
    if (mobile) await page.waitForTimeout(350);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: path.join(promo, `${device}-${name}.png`),
      animations: 'disabled',
    });
  }
  async function save(number) {
    const name = `Favourite hymn ${number}`;
    await activate(button(name));
    await page.getByRole('button', { name, exact: true, pressed: true }).waitFor();
  }
  const browse = page.getByRole('link', { name: 'Browse All Songs', exact: true });
  await shot('home-light');
  await activate(button('Switch to dark mode'));
  await shot('home-dark');
  await activate(button('Switch to light mode'));
  await search.fill('solid rock');
  await shot('home-search');
  await activate(browse);
  await activate(button('Switch to dark mode'));
  await activate(button('Switch to light mode'));
  for (const number of [2, 5]) await save(number);
  await shot('library-light');
  await activate(button('Filters'));
  await page.getByLabel('Title starts with').selectOption('m');
  await shot('filters');
  await activate(button('Close'));
  await search.fill('solid rock');
  await shot('search');
  await save(23);
  await activate(page.getByRole('link', { name: /23 My Hope/ }));
  await shot('reader-light');
  await activate(button('Settings'));
  const background = page.getByLabel('Library background');
  assert.equal(await background.isVisible(), !mobile);
  if (!mobile) assert.equal(await background.inputValue(), 'music');
  await shot('settings-light');
  await activate(button('Library dark mode'));
  await shot('settings');
  await activate(button('Done'));
  await shot('reader-dark');
  if (!mobile) {
    async function setBackground(value, dark) {
      await button('Settings').click();
      await background.selectOption(value);
      const theme = button('Library dark mode');
      if ((await theme.getAttribute('aria-pressed')) !== String(dark)) await theme.click();
      await button('Done').click();
    }
    await setBackground('glass', true);
    await shot('stained-glass');
    await setBackground('paper', false);
    await shot('endpapers');
    await setBackground('music', true);
  }
  await activate(page.getByRole('link', { name: 'Favourites' }));
  await shot('favourites');
  await activate(page.getByRole('link', { name: 'Hymns for All Times' }));
  await activate(browse);
  await shot('library-dark');
  await search.fill('133');
  await shot('number');
  await activate(button('Present hymn 133'));
  await page.getByRole('main', { name: 'Hymn projection' }).waitFor();
  const progress = page.getByRole('progressbar', { name: 'Hymn progress' });
  const exit = await button('Leave presentation').boundingBox();
  const hymnTitle = page
    .getByRole('main')
    .locator('header')
    .getByText('Jesus Opened Up The Way', { exact: true });
  const title = await hymnTitle.boundingBox();
  const bar = await progress.boundingBox();
  assert.ok(title.x < page.viewportSize().width * 0.2 && title.y < exit.y + exit.height);
  assert.ok(title.x + title.width < exit.x);
  if (mobile) assert.ok(bar.y >= Math.max(title.y + title.height, exit.y + exit.height) + 6);
  else assert.ok(title.x + title.width <= bar.x);
  assert.ok(exit.y < 32 && exit.x > page.viewportSize().width * 0.8);
  assert.equal(await progress.getAttribute('aria-valuenow'), '1');

  // Measure every visible row, including wrapped words.
  const rowStarts = () =>
    page.locator('[data-line]').evaluateAll((lines) => {
      const range = document.createRange();
      return lines.flatMap((line) => {
        range.selectNodeContents(line);
        return Array.from(range.getClientRects(), (rect) => rect.x);
      });
    });
  const verse = await rowStarts();
  await shot('verse');
  await page.keyboard.press('ArrowRight');
  await page.getByText('Chorus 1 of 3', { exact: true }).first().waitFor();
  assert.equal(await progress.getAttribute('aria-valuenow'), '2');
  if (mobile) {
    const starts = [...verse, ...(await rowStarts())];
    assert.ok(Math.max(...starts) - Math.min(...starts) < 1, 'Portrait lyric rows moved');
  }
  await shot('chorus');
  await activate(button('Show presentation controls'));
  await shot('controls');
  await activate(button('Settings'));
  assert.equal(await background.count(), 0);
  await shot('projection-settings');
  await activate(button('Done'));
  await page.keyboard.press('n');
  const checkFocus = async () =>
    assert.equal(await search.evaluate((el) => el === document.activeElement), !mobile);
  await checkFocus();
  assert.equal(await hymnTitle.isVisible(), !mobile);
  if (!mobile) await search.fill('23');
  await shot('next-hymn');
  await search.fill('solid rock');
  await search.press('Enter');
  await page.getByRole('searchbox', { name: 'Search all hymns' }).waitFor();
  await checkFocus();
  assert.equal(await hymnTitle.isVisible(), !mobile);
  await shot('lookup');
  await search.press('Enter');
  await activate(button('Switch to light mode'));
  await shot('projection-light');

  await page.keyboard.press('t');
  await page.keyboard.press('n');
  await search.fill('3');
  await search.press('Enter');
  await shot('hymn-3-verse');
  // This hymn alternates long, wrapped verses with a short four-line chorus.
  // Check the actual text origin, which depends on browser font metrics.
  const origin = () =>
    page
      .locator('[data-line]')
      .first()
      .evaluate((line) => {
        const range = document.createRange();
        range.selectNodeContents(line);
        const { x, y } = range.getClientRects()[0];
        return [x, y, getComputedStyle(line).fontSize];
      });
  const first = await origin();
  for (let i = 1; i < 8; i++) {
    await page.keyboard.press('ArrowRight');
    await page
      .getByText(`${i % 2 ? 'Chorus' : 'Verse'} ${Math.floor(i / 2) + 1} of 4`, { exact: true })
      .first()
      .waitFor();
    if (i === 1) await shot('hymn-3-chorus');
    assert.deepEqual(await origin(), first, `Hymn 3 moved at section ${i + 1} on ${device}`);
  }

  // Check the actual CSS on a section change, including the reduced-motion
  // setting used for the screenshots. Pause mid-fade to catch any movement.
  await page.addStyleTag({ content: '[data-paired] * { animation-play-state: paused !important }' });
  const lyrics = page.locator('[data-paired]');
  await page.keyboard.press('ArrowLeft');
  await page.getByText('Verse 4 of 4', { exact: true }).first().waitFor();
  assert.equal(await lyrics.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.keyboard.press('ArrowRight');
  await page.getByText('Chorus 4 of 4', { exact: true }).first().waitFor();
  const opacities = await lyrics.evaluate((el) =>
    el.getAnimations({ subtree: true }).map((animation) => {
      animation.currentTime = animation.effect.getTiming().duration / 2;
      return Number(getComputedStyle(animation.effect.target).opacity);
    })
  );
  assert.equal(opacities.length, 1);
  assert.ok(opacities[0] > 0 && opacities[0] < 1);
  assert.deepEqual(await origin(), first, `Hymn 3 moved during the fade on ${device}`);
  await page.close();
}

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  });
  try {
    await capture(browser, false);
    await capture(browser, true);
    // Preserve the pixel sizes declared for the PWA install dialog.
    for (const [name, width, height, deviceScaleFactor] of [
      ['desktop', 1280, 720, 3],
      ['iPad', 768, 1024, 2],
    ]) {
      const page = await open(
        browser,
        { viewport: { width, height }, deviceScaleFactor },
        '/song/23'
      );
      await page.screenshot({ path: path.join(assets, `${name}_songPreview.png`) });
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
