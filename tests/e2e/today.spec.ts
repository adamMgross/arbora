import { expect, test, type Page } from './test';

const LONGEST_NIGHT = new Date('2026-12-23T21:00:00-08:00');
const PLUM_MORNING = new Date('2027-02-01T09:00:00-08:00');
const PLUM_AFTERNOON = new Date('2027-02-01T14:30:00-08:00');
const MAY_MORNING = new Date('2026-05-12T09:00:00-07:00');

async function openToday(page: Page, at: Date, hash = '') {
  await page.clock.setFixedTime(at);
  await page.goto(`today.html${hash}`);
  await page.locator('#day.is-ready').waitFor();
}

const picture = (page: Page) =>
  page.evaluate(() => {
    const { left, right, top, bottom } = document.getElementById('day-picture')!.getBoundingClientRect();
    const text = document.getElementById('main')!.getBoundingClientRect().top;
    return {
      left,
      right,
      top,
      bottom,
      text,
      width: innerWidth,
      stage: document.getElementById('day-stage')!.clientHeight,
    };
  });

const wholeAt = (page: Page) =>
  page.evaluate(() => {
    const image = document.getElementById('day-picture') as HTMLImageElement;
    const stage = document.getElementById('day-stage')!;
    return stage.clientHeight - (stage.clientWidth * image.height) / image.width;
  });

test('the picture fills the screen, then draws back until all of it is showing', async ({ page }) => {
  await openToday(page, LONGEST_NIGHT);
  const filled = await picture(page);
  expect(filled.left).toBeLessThanOrEqual(0);
  expect(filled.right).toBeGreaterThanOrEqual(filled.width);
  expect(filled.bottom - filled.top).toBeCloseTo(filled.stage, 0);

  await page.evaluate((y) => scrollTo(0, y), await wholeAt(page));
  await expect
    .poll(async () => {
      const { left, right, width } = await picture(page);
      return Math.abs(left) < 1 && Math.abs(right - width) < 1;
    })
    .toBe(true);
  const whole = await picture(page);
  expect(whole.top).toBeGreaterThan(-1);
  expect(Math.abs(whole.bottom - whole.text)).toBeLessThan(1);
});

test('a text is answered by another tradition, and each names its translation', async ({ page }) => {
  await openToday(page, LONGEST_NIGHT);
  await expect(page.locator('h1')).toHaveText('The longest night');
  await expect(page.locator('#day-line')).toContainText('The moon is full.');
  await expect(page.locator('#answer-voice')).toHaveText(/^An answer from /);
  for (const id of ['text-words', 'text-source', 'answer-words', 'answer-source'])
    expect((await page.locator(`#${id}`).innerText()).trim().length).toBeGreaterThan(8);
});

test('everyone on the same day reads the same page, and the next window brings another', async ({ page }) => {
  await openToday(page, LONGEST_NIGHT);
  const first = await page.locator('#text-words').innerText();
  await page.reload();
  await expect(page.locator('#text-words')).toHaveText(first);
  await openToday(page, new Date('2026-12-29T09:00:00-08:00'));
  await expect(page.locator('#text-words')).not.toHaveText(first);
});

test('a window with no pair yet shows its picture whole, with the reading for the day', async ({ page }) => {
  await openToday(page, MAY_MORNING);
  await expect(page.locator('h1')).toHaveText('May Gray settles on the coast');
  await expect(page.locator('#day-answer')).toBeHidden();
  await expect(page.locator('#text-words')).not.toBeEmpty();
  const shown = await picture(page);
  expect(shown.left).toBeCloseTo(0, 0);
  expect(shown.right).toBeCloseTo(shown.width, 0);
});

test('the morning brings an invocation, the evening a reflection, and the afternoon is left alone', async ({
  page,
}) => {
  await openToday(page, PLUM_MORNING);
  await expect(page.locator('#day-hour-name')).toHaveText('This morning');
  await openToday(page, LONGEST_NIGHT);
  await expect(page.locator('#day-hour-name')).toHaveText('This evening');
  await openToday(page, PLUM_AFTERNOON);
  await expect(page.locator('#day-hour')).toBeHidden();
});

test('a line written on the page is there on return, and again in the same window a year later', async ({ page }) => {
  await openToday(page, LONGEST_NIGHT);
  await page.locator('#day-note').fill('Frost on the inside of the window.');
  await page.getByRole('button', { name: 'Write it on the page' }).click();
  await expect(page.locator('#day-notes')).toHaveText('2026Frost on the inside of the window.');
  await expect(page.locator('#day-write')).toBeHidden();
  await openToday(page, new Date('2027-12-23T21:00:00-08:00'));
  await expect(page.locator('#day-notes')).toHaveText('2026Frost on the inside of the window.');
  await expect(page.locator('#day-write')).toBeVisible();
});

test('markup typed into a line is shown as typed', async ({ page }) => {
  await openToday(page, LONGEST_NIGHT);
  await page.locator('#day-note').fill('<img src=x> & rain');
  await page.getByRole('button', { name: 'Write it on the page' }).click();
  await expect(page.locator('#day-notes')).toHaveText('2026<img src=x> & rain');
});

test('a text can be saved, survives a reload, and can be removed', async ({ page }) => {
  await openToday(page, LONGEST_NIGHT);
  const words = await page.locator('#text-words').textContent();
  const save = page.locator('#day-save');
  await save.click();
  await expect(save).toHaveText('Saved');
  await page.reload();
  await expect(save).toHaveText('Saved');
  expect(await page.locator('.saved-words').textContent()).toBe(words);
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(save).toHaveText('Save');
  await expect(page.locator('#day-saved')).toBeHidden();
});

test('readings saved on the old page still show', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('arbora-saved-readings', JSON.stringify([{ text: 'An older line', source: 'Old Source' }])),
  );
  await openToday(page, LONGEST_NIGHT);
  await expect(page.locator('.saved-words')).toHaveText(['An older line']);
  await expect(page.locator('#day-saved .day-source')).toHaveText(['Old Source']);
});

test('a link to a window opens that window, and does not ask for a line out of season', async ({ page }) => {
  await openToday(page, LONGEST_NIGHT, '#window-72');
  await expect(page.locator('h1')).toHaveText('Plums bloom early');
  await expect(page.locator('#day-write')).toBeHidden();
  await expect(page.locator('#day-line')).not.toContainText('moon');
});

test('with reduced motion the picture is whole from the start', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openToday(page, LONGEST_NIGHT);
  const { left, right, width } = await picture(page);
  expect(left).toBeCloseTo(0, 0);
  expect(right).toBeCloseTo(width, 0);
});

test('nothing scrolls sideways, and every control is large enough for a thumb', async ({ page }) => {
  for (const hash of ['', '#window-10', '#window-20']) {
    await openToday(page, LONGEST_NIGHT, hash);
    const { overflow, small } = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      small: [...document.querySelectorAll('#main button, #main textarea, #main .day-link, .nav-toggle')]
        .map((el) => [el.id || el.className, el.getBoundingClientRect().height] as const)
        .filter(([, height]) => height > 0 && height < 44),
    }));
    expect(overflow, hash).toBeLessThanOrEqual(0);
    expect(small, hash).toEqual([]);
  }
});
