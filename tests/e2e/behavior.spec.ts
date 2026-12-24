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

  test('the nav blurs the content scrolled beneath it', async ({ page }) => {
    await page.goto('cosmology.html');
    await expect(page.locator('.site-nav')).toHaveCSS('backdrop-filter', /blur\(16px\)/);
  });

  test('canon sub-pages highlight only the Canon link as active', async ({ page }) => {
    await page.goto('canon-stoics.html');
    await expect(page.locator('.nav-links a.active')).toHaveText(['Canon']);
  });

  test('the nav hides when scrolling down and returns when scrolling up', async ({ page }) => {
    await page.goto('cosmology.html');
    const nav = page.locator('.site-nav');
    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect(nav).toHaveClass(/scrolled/);
    await expect(nav).toHaveClass(/nav-hidden/);
    await page.evaluate(() => window.scrollTo(0, 1300));
    await expect(nav).not.toHaveClass(/nav-hidden/);
  });
});

test.describe('content pages', () => {
  test('the scroll progress bar tracks position down to full width at the bottom', async ({ page }) => {
    await page.goto('cosmology.html');
    const bar = page.locator('.scroll-progress');
    await expect(bar).toHaveCSS('width', '0px');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(async () => bar.evaluate((el) => (el as HTMLElement).style.width)).toBe('100%');
  });

  test('every blockquote gets a copy button that confirms after copying', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('canon-stoics.html');
    const quotes = page.locator('.page-content blockquote');
    const count = await quotes.count();
    expect(count).toBeGreaterThan(5);
    await expect(page.locator('.page-content blockquote .copy-btn')).toHaveCount(count);
    const first = quotes.first();
    await first.locator('.copy-btn').click();
    await expect(first.locator('.copy-btn')).toHaveText('copied');
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toContain('Constantly regard the universe');
  });

  test('headings are revealed once scrolled into view', async ({ page }) => {
    await page.goto('cosmology.html');
    const last = page.locator('.page-content h2').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toHaveClass(/revealed/);
  });

  test('focusing a tree branch link reveals its leaf labels and blurring hides them', async ({ page }) => {
    await page.goto('tree.html');
    const branch = page.locator('.tree-branch').first();
    const leaf = branch.locator('.leaf-label').first();
    await expect(leaf).toHaveCSS('opacity', '0');
    await branch.locator('a').focus();
    await expect(leaf).toHaveCSS('opacity', '0.8');
    await branch.locator('a').blur();
    await expect(leaf).toHaveCSS('opacity', '0');
  });

  test('the offline bar appears when the browser goes offline', async ({ page, context }) => {
    await page.goto('cosmology.html');
    const bar = page.locator('.offline-bar');
    await expect(bar).not.toHaveClass(/visible/);
    await context.setOffline(true);
    await expect(bar).toHaveClass(/visible/);
  });
});
