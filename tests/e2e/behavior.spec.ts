import { expect, test, type Page } from './test';

const SPRING_MORNING = new Date('2026-04-22T09:00:00-07:00');

test.describe('navigation', () => {
  test('mobile menu toggle opens and closes the link list and reports aria-expanded', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('cosmology.html');
    const toggle = page.locator('.nav-toggle');
    const links = page.locator('.nav-links');
    await toggle.click();
    await expect(links).toHaveClass(/open/);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await toggle.click();
    await expect(links).not.toHaveClass(/open/);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('canon sub-pages highlight only the Canon link as active', async ({ page }) => {
    await page.goto('canon-stoics.html');
    await expect(page.locator('.nav-links a[aria-current]')).toHaveText(['Canon']);
  });

  test('the nav hides when scrolling down and returns when scrolling up', async ({ page }) => {
    await page.goto('cosmology.html');
    const nav = page.locator('.site-nav');
    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect(nav).toHaveClass(/nav-hidden/);
    await page.evaluate(() => window.scrollTo(0, 1300));
    await expect(nav).not.toHaveClass(/nav-hidden/);
  });
});

test.describe('content pages', () => {
  test('every passage can be copied with its source', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('canon-stoics.html');
    const quotes = page.locator('.passage');
    const count = await quotes.count();
    expect(count).toBeGreaterThan(5);
    await expect(page.locator('.passage .copy-btn')).toHaveCount(count);
    const first = quotes.first();
    await first.locator('.copy-btn').click();
    await expect(first.locator('.copy-btn')).toHaveText('Copied');
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toMatch(/Constantly regard the universe[\s\S]+\n.*trans\. George Long/);
  });

  test('the offline bar appears when the browser goes offline', async ({ page, context }) => {
    await page.goto('cosmology.html');
    const bar = page.locator('.offline-bar');
    await expect(bar).not.toHaveClass(/visible/);
    await context.setOffline(true);
    await expect(bar).toHaveClass(/visible/);
  });
});
