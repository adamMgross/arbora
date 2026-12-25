import { expect, test, type Locator, type Page } from './test';

const box = async (locator: Locator) => (await locator.boundingBox())!;

async function expectNoSideScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe('on a phone, the hub', () => {
  test('stacks the three decks one to a row', async ({ page }) => {
    await page.goto('oracles.html');
    const links = page.locator('.deck-link');
    await expect(links).toHaveCount(3);
    const [a, b, c] = await Promise.all([0, 1, 2].map((i) => box(links.nth(i))));
    expect(a!.x).toBe(b!.x);
    expect(b!.x).toBe(c!.x);
    expect(b!.y).toBeGreaterThanOrEqual(a!.y + a!.height);
    expect(c!.y).toBeGreaterThanOrEqual(b!.y + b!.height);
    await expectNoSideScroll(page);
  });
});

test.describe('on a phone, every deck', () => {
  for (const deck of ['wood', 'sky', 'year']) {
    test(`${deck} runs edge to edge without side scroll`, async ({ page }) => {
      await page.goto(`${deck}.html`);
      await page.locator('arbora-scene.mounted').waitFor();
      const width = page.viewportSize()!.width;
      expect((await box(page.locator('arbora-scene'))).width).toBe(width);
      await expectNoSideScroll(page);
    });
  }
});
