import { resolve } from 'node:path';
import { listPages } from '../parity/site.mjs';
import { filledPicture, picture, wholeAt } from './opening';
import { expect, test } from './test';

const pages: string[] = listPages(resolve(process.env.E2E_DIR ?? 'dist'));
const DECKS = ['wood.html', 'sky.html', 'year.html'];
const phoneOnly = () => test.skip(test.info().project.name === 'e2e', 'the painting fills only a phone');

for (const path of ['index.html', 'principles.html', 'cosmology-tao.html', 'canon-stoics.html'])
  test(`${path} opens inside its painting, then shows all of it`, async ({ page }) => {
    phoneOnly();
    await page.goto(path);
    const filled = await filledPicture(page);
    expect(filled.left).toBeLessThanOrEqual(0);
    expect(filled.right).toBeGreaterThanOrEqual(filled.width);
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), await wholeAt(page));
    await expect
      .poll(async () => {
        const { left, right, width, bottom, text } = await picture(page);
        return Math.max(Math.abs(left), Math.abs(right - width), Math.abs(bottom - text));
      })
      .toBeLessThan(1);
  });

for (const part of [0, 1, 2, 3])
  test(`every page but the decks has a painting that loads, and none scrolls sideways on the smallest phone, quarter ${part + 1}`, async ({
    page,
  }) => {
    phoneOnly();
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 320, height: 568 });
    const wrong: string[] = [];
    for (const path of pages.filter((_, at) => at % 4 === part)) {
      await page.goto(path);
      const { overflow, painted } = await page.evaluate(async () => {
        const image = document.querySelector<HTMLImageElement>('.opening-stage img');
        await image?.decode();
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          painted: image !== null && image.naturalWidth > 0 && image.alt !== '',
        };
      });
      if (overflow > 0) wrong.push(`${path} scrolls sideways by ${overflow}`);
      if (!painted && !DECKS.includes(path)) wrong.push(`${path} has no painting`);
    }
    expect(wrong).toEqual([]);
  });

test('a door opens its chapter, the end leads to the next, and back returns to the door', async ({ page }) => {
  await page.goto('principles.html');
  const door = page.locator('.door', { hasText: 'Dwell in Deep Time' });
  await door.scrollIntoViewIfNeeded();
  await door.click();
  await expect(page.locator('h1')).toHaveText('Dwell in Deep Time');
  await expect(page.locator('.door')).toHaveCount(1);
  await page.locator('.door').click();
  await expect(page.locator('h1')).toHaveText('Seek Clarity Through Practice');
  await page.goBack();
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('The Eight Principles');
  await expect(door).toBeInViewport();
});

for (const [path, target] of [
  ['principles.html#principle-5', '#principle-5'],
  ['canon-stoics.html#seneca', '#seneca'],
  ['canon-poetry.html#kabir', '#kabir'],
] as const) {
  test(`a link to ${path} settles with the top of ${target} in view`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const top = () => page.locator(target).evaluate((element) => Math.round(element.getBoundingClientRect().top));
    let settled = Number.NaN;
    await expect
      .poll(
        async () => {
          const before = settled;
          settled = await top();
          return settled === before;
        },
        { intervals: [250] },
      )
      .toBe(true);
    expect(settled).toBeGreaterThanOrEqual(0);
    expect(settled).toBeLessThan(40);
  });
}

test('a toolbar that shrinks mid-scroll does not move the text', async ({ page }) => {
  phoneOnly();
  await page.goto('principles.html');
  await filledPicture(page);
  await page.evaluate(() => scrollTo(0, 100));
  await expect.poll(async () => (await picture(page)).text).toBeLessThan(600);
  const before = await picture(page);
  await page.setViewportSize({ width: before.width, height: 740 });
  await expect.poll(async () => (await picture(page)).stage).toBe(740);
  expect((await picture(page)).text).toBeCloseTo(before.text, 0);
});

test('home names the current window and leads into Today', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-23T21:00:00-08:00'));
  await page.goto('index.html');
  await expect(page.locator('h1')).toHaveText('Arbora');
  await page.getByRole('link', { name: 'The longest night' }).click();
  await expect(page.locator('h1')).toHaveText('The longest night');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('a chapter and the home page still show their words', async ({ page }) => {
    for (const [path, words] of [
      ['rituals-winter.html', 'Light candles on the darkest evenings'],
      ['index.html', 'The canon is never closed'],
    ] as const) {
      await page.goto(path);
      await expect(page.locator('#main').getByText(words)).toBeVisible();
      await expect(page.locator('.door').first()).toBeVisible();
    }
  });
});
