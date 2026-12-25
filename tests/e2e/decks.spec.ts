import { expect, test, type Locator, type Page } from './test';

const SPRING_NIGHT = new Date('2026-04-22T21:00:00-07:00');
const SPRING_NOON = new Date('2026-04-22T12:00:00-07:00');
const COMMONS = /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/;

async function openDeck(page: Page, path: string, at: Date, seed?: Record<string, unknown>) {
  await page.addInitScript(() => {
    let a = 0x9e3779b9;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  await page.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries))
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
  }, seed ?? {});
  await page.clock.install({ time: at });
  await page.goto(path);
  await page.locator('arbora-scene.mounted').waitFor();
}

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: true });
const dialog = (page: Page) => page.getByRole('dialog');
const cardName = (page: Page) => page.locator('.foot h2');
const journal = async (page: Page, key: string) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null') as { entries: unknown[] } | null, key);

const readDeck = <T>(page: Page) =>
  page.locator('arbora-scene script[type="application/json"]').evaluate((el) => JSON.parse(el.textContent ?? '') as T);

async function expectPainted(picture: Locator) {
  await expect(picture).toHaveAttribute('alt', /\w/);
  await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeTruthy();
}

async function expectFits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const small = await page.locator('arbora-scene button, arbora-scene textarea').evaluateAll((all) =>
    all
      .filter((el) => !el.classList.contains('back'))
      .map((el) => [el.textContent || el.className, el.getBoundingClientRect()] as const)
      .filter(([, r]) => r.width > 0 && (r.height < 44 || r.width < 44))
      .map(([name, r]) => `${name} ${r.width}x${r.height}`),
  );
  expect(small).toEqual([]);
}

test('the hub links to the three decks, and a page without a deck loads no deck code', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('oracles.html');
  await expect(page.locator('.deck-link')).toHaveCount(3);
  await page.goto('cosmology.html');
  await page.waitForLoadState('networkidle');
  expect(requests.some((u) => /_astro\/(wood|sky|year)\./.test(u))).toBe(false);
});

test.describe('the wood', () => {
  async function choose(page: Page, at = 0.5) {
    await expect(page.locator('.fan:not(.gone)')).toBeVisible();
    const { x, y, width } = (await page.locator('.fan').boundingBox())!;
    const back = (await page.locator('.fan .back').nth(6).boundingBox())!;
    const hit = () =>
      page.evaluate(
        ([px, py]) => !!document.elementFromPoint(px!, py!)?.closest('.fan'),
        [x + width / 2, back.y + back.height / 2],
      );
    await expect.poll(hit).toBe(true);
    await page.mouse.move(x + width / 2, back.y + back.height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width * at, Math.max(y, back.y) + back.height / 2, { steps: 6 });
    await expect(page.locator('.fan .back.up')).toHaveCount(1);
    await page.mouse.up();
  }

  async function draw(page: Page, at?: number) {
    await choose(page, at);
    await button(page, 'Turn the card over').click();
    await expect(cardName(page)).toBeVisible();
    await expect(page.locator('.one')).toHaveCount(0);
    return (await cardName(page).textContent())!;
  }

  test('a card chosen from the fan rises face down, turns over to its picture, and keeps its words until asked', async ({
    page,
  }) => {
    await openDeck(page, 'wood.html', SPRING_NIGHT);
    await expect(page.locator('.ask')).toHaveText('Hold your question, and choose a card.');
    await expect(page.locator('.fan .back')).toHaveCount(13);
    await choose(page, 0.3);
    await expect(button(page, 'Turn the card over')).toBeVisible();
    await expect(cardName(page)).toHaveCount(0);
    await button(page, 'Turn the card over').click();
    await expect(cardName(page)).toBeVisible();
    await expectPainted(page.locator('.full img'));
    await expect(dialog(page)).toHaveCount(0);
    await expect(page.locator('.foot')).toBeInViewport({ ratio: 1 });
    await expectFits(page);

    const name = (await cardName(page).textContent())!;
    await button(page, 'Read').click();
    await expect(dialog(page).locator('h2')).toHaveText(name);
    await expect(dialog(page).locator('blockquote cite')).not.toBeEmpty();
    await expect(dialog(page).getByRole('link').last()).toHaveAttribute('href', COMMONS);
    await expectPainted(dialog(page).locator('img.whole'));
    await expectFits(page);
    await dialog(page).evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect(button(page, 'Close')).toBeInViewport({ ratio: 1 });
    await dialog(page).getByLabel('One line, in your own words').fill('I have been walking in circles on purpose.');
    await button(page, 'Keep it').click();
    await expect(dialog(page).locator('.kept')).toHaveText('Kept on this device.');
    await button(page, 'Back to the card').click();
    await expect(dialog(page)).toHaveCount(0);
    expect((await journal(page, 'arbora-wood'))!.entries).toEqual([
      expect.objectContaining({ status: 'kept', line: 'I have been walking in circles on purpose.' }),
    ]);
    await expect(page.locator('.after summary')).toHaveCount(1);
  });

  test('the spread grows to an elder, a spirit, and a passage, and no more', async ({ page }) => {
    await openDeck(page, 'wood.html', SPRING_NIGHT);
    const names = [await draw(page, 0.2)];
    await button(page, 'Draw another').click();
    await expect(page.locator('.ask')).toHaveText('Choose one to lay beside it.');
    await expect(page.locator('.row button b')).toHaveText(names);
    names.push(await draw(page, 0.8));
    await button(page, 'Draw a third').click();
    names.push(await draw(page));
    await button(page, 'See all three').click();
    await expect(page.locator('.row.all span')).toHaveText(['Where you stand', 'What meets you', 'What is happening']);
    expect((await page.locator('.row.all b').allTextContents()).sort()).toEqual([...names].sort());
    await expectFits(page);

    const { cards } = await readDeck<{ cards: Array<{ name: string; circle: string }> }>(page);
    const circles = await page.locator('.row.all b').allTextContents();
    expect(circles.map((n) => cards.find((c) => c.name === n)!.circle)).toEqual(['Elder', 'Spirit', 'Passage']);

    await page.locator('.row.all button').first().click();
    await expect(cardName(page)).toHaveText(circles[0]!);
    await button(page, 'Back to the cards').click();
    await button(page, 'Gather the cards').click();
    await expect(page.locator('.row button')).toHaveCount(0);
    await expect(page.locator('.fan .back')).toHaveCount(13);
  });

  test('a card put back leaves the spread and another can be drawn', async ({ page }) => {
    await openDeck(page, 'wood.html', SPRING_NIGHT);
    await draw(page);
    await button(page, 'Put it back').click();
    await expect(page.locator('.row button')).toHaveCount(0);
    await draw(page);
    await expect(button(page, 'Draw another')).toBeVisible();
  });

  test('a card can be chosen without a pointer', async ({ page }) => {
    await openDeck(page, 'wood.html', SPRING_NIGHT);
    await button(page, 'Card 4 of 13').focus();
    await page.keyboard.press('Enter');
    await expect(button(page, 'Turn the card over')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(cardName(page)).toBeVisible();
  });

  test('the last line kept waits under the deck and takes what came of it', async ({ page }) => {
    await openDeck(page, 'wood.html', SPRING_NIGHT, {
      'arbora-wood': {
        entries: [
          {
            iso: '2026-04-20T04:10:00.000Z',
            cards: { Elder: 'The Aspen', Spirit: 'Kodama', Passage: 'The Nurse Log' },
            line: 'Let the old job be the log.',
            status: 'kept',
            outcome: '',
          },
        ],
      },
    });
    await page.locator('.after summary').click();
    await expect(page.locator('.after')).toContainText('The Aspen, Kodama, The Nurse Log');
    await expect(page.getByText('Let the old job be the log.')).toBeVisible();
    await page.getByLabel('What came of it?').fill('It fed the garden.');
    await button(page, 'Add').click();
    await page.reload();
    await page.locator('.after summary').click();
    await expect(page.getByText('What came of it: It fed the garden.')).toBeVisible();
  });

  test('a line left on a branch is never shown again', async ({ page }) => {
    await openDeck(page, 'wood.html', SPRING_NIGHT);
    await draw(page);
    await button(page, 'Read').click();
    await dialog(page).getByRole('textbox').fill('A hard one.');
    await button(page, 'Leave it on a branch').click();
    await expect(dialog(page).locator('.kept')).toContainText('It will not be shown again.');
    await page.reload();
    await page.locator('.fan').waitFor();
    await expect(page.locator('.after summary')).toHaveCount(0);
  });

  test('for the table, the gathering page deals one passage with its prompt and saves nothing', async ({ page }) => {
    await page.goto('rituals-gathering.html');
    await page.getByRole('link', { name: 'Draw for the table' }).click();
    await expect(page.locator('.ask')).toHaveText('Choose a card for the table.');
    const name = await draw(page);
    const { cards } = await readDeck<{ cards: Array<{ name: string; circle: string; table?: string }> }>(page);
    const card = cards.find((c) => c.name === name)!;
    expect(card.circle).toBe('Passage');
    await expect(button(page, 'Draw another')).toHaveCount(0);
    await button(page, 'Read').click();
    await expect(dialog(page)).toContainText(card.table!);
    await expect(dialog(page).locator('form')).toHaveCount(0);
    expect(await journal(page, 'arbora-wood')).toBeNull();
  });

  test('the link to the table on the deck itself deals the table hand in place', async ({ page }) => {
    await openDeck(page, 'wood.html', SPRING_NIGHT);
    await draw(page);
    await page.getByRole('link', { name: 'Draw for the table' }).click();
    await expect(page.locator('.ask')).toHaveText('Choose a card for the table.');
    await expect(page.locator('.ask')).toBeInViewport();
    await expect(page.locator('.full')).toHaveCount(0);
    await draw(page);
    await expect(button(page, 'Draw another')).toHaveCount(0);
  });
});

test.describe('the sky', () => {
  const lights = (page: Page) => page.locator('.light');

  async function touchTheDark(page: Page) {
    const spot = await page.evaluate(() => {
      for (let y = 160; y < innerHeight * 0.6; y += 12)
        for (let x = 30; x < innerWidth - 30; x += 12) {
          const clear = [-20, 0, 20].every((d) => !document.elementFromPoint(x + d, y)?.closest('button, .ask'));
          if (clear) return { x, y };
        }
      return null;
    });
    await page.mouse.click(spot!.x, spot!.y);
  }

  for (const [when, at, words] of [
    ['by night', SPRING_NIGHT, 'These lights are over California now.'],
    ['by day, for the night that is coming', SPRING_NOON, 'These lights will stand over California tonight.'],
  ] as const)
    test(`opens on a full screen of lights that can be touched at once, ${when}`, async ({ page }) => {
      await openDeck(page, 'sky.html', at);
      await expect(page.locator('.ask')).toContainText(words);
      expect(await lights(page).count()).toBeGreaterThan(5);
      const screen = page.viewportSize()!;
      const boxes = await lights(page).evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON()));
      const inView = boxes.filter((b: DOMRect) => b.left > 0 && b.right < screen.width);
      expect(inView.length).toBeGreaterThan(1);
      const heights = boxes.map((b: DOMRect) => b.top);
      expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(screen.height * 0.3);
      await expectFits(page);
    });

  test('a touched light opens its own card, says what to set down and receive, and the sky can be asked again', async ({
    page,
  }) => {
    await openDeck(page, 'sky.html', SPRING_NIGHT);
    const { plates } = await readDeck<{ plates: Array<{ id: string; name: string; set: string }> }>(page);
    const seen = new Set<string>();
    for (const i of [0, 1, 2]) {
      const light = lights(page).nth(i);
      const id = /light-(\w+)/.exec((await light.getAttribute('class'))!)![1]!;
      const plate = plates.find((p) => p.id === id)!;
      await light.scrollIntoViewIfNeeded();
      await light.click();
      await expect(cardName(page)).toHaveText(plate.name);
      await expectPainted(page.locator('.orb img'));
      await expect(page.locator('.foot')).toBeInViewport({ ratio: 1 });
      await button(page, 'Read').click();
      await expect(dialog(page)).toContainText(`Set down ${plate.set.charAt(0).toLowerCase()}${plate.set.slice(1)}`);
      await expect(dialog(page)).toContainText('Receive ');
      await expect(dialog(page)).toContainText('tonight');
      await expect(dialog(page).getByRole('link').last()).toHaveAttribute('href', COMMONS);
      await expectFits(page);
      await button(page, 'Back to the card').click();
      await button(page, 'Look up again').click();
      await expect(page.locator('.orb')).toHaveCount(0);
      seen.add(plate.name);
    }
    expect(seen.size).toBe(3);
  });

  test('the dark between the lights answers with a mystery, and a different one each time', async ({ page }) => {
    await openDeck(page, 'sky.html', SPRING_NIGHT);
    const { plates } = await readDeck<{ plates: Array<{ name: string; kind: string }> }>(page);
    let last = '';
    for (let i = 0; i < 4; i++) {
      await touchTheDark(page);
      const name = (await cardName(page).textContent())!;
      expect(plates.find((p) => p.name === name)!.kind).toBe('beyond');
      expect(name).not.toBe(last);
      last = name;
      await button(page, 'Look up again').click();
    }
  });

  test('a line kept under a card is the first thing met when that card opens again', async ({ page }) => {
    await openDeck(page, 'sky.html', SPRING_NIGHT);
    const open = async () => {
      await lights(page).first().scrollIntoViewIfNeeded();
      await lights(page).first().click();
      await button(page, 'Read').click();
    };
    await open();
    await dialog(page).getByRole('textbox').fill('Quiet, and the moon low.');
    await button(page, 'Keep it').click();
    await page.reload();
    await page.locator('.light').first().waitFor();
    await open();
    await expect(dialog(page).locator('h2 ~ .return')).toContainText('Quiet, and the moon low.');
    const { entries } = (await journal(page, 'arbora-sky'))!;
    expect(String((entries[0] as { heavens: string }).heavens)).toContain('Tonight · The Moon in');
  });

  test('stands over the reader only when asked, keeps a coarse place, and can return to California', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -33.86882, longitude: 151.20929 });
    await openDeck(page, 'sky.html', SPRING_NIGHT);
    const places = () => lights(page).evaluateAll((all) => all.map((el) => el.outerHTML));
    const california = await places();
    await button(page, 'See the sky over where you are').click();
    await expect(button(page, 'Return to the California sky')).toBeVisible();
    await expect(page.locator('.ask')).toContainText('over you');
    expect(await page.evaluate(() => localStorage.getItem('arbora-place'))).toBe('{"lat":-33.9,"lon":151.2}');
    expect(await places()).not.toEqual(california);
    await page.reload();
    await button(page, 'Return to the California sky').click();
    await expect(page.locator('.ask')).toContainText('California');
  });

  test('stays over California when the browser refuses', async ({ page }) => {
    await openDeck(page, 'sky.html', SPRING_NIGHT);
    await button(page, 'See the sky over where you are').click();
    await expect(page.locator('.after [role="status"]')).toHaveText(
      'Your browser did not share a place, so the sky stays over California.',
    );
  });
});

test.describe('the year', () => {
  const WEEK = 'Lupine paints the hillsides';

  test('opens on the print of this week, and draws it a different companion wherever the year is stopped', async ({
    page,
  }) => {
    await openDeck(page, 'year.html', SPRING_NOON);
    await expect(cardName(page)).toHaveText(WEEK);
    await expectPainted(page.locator('.leaf.world img'));
    await expectFits(page);
    await button(page, 'Draw its companion').click();
    for (let i = 0; i < 3; i++) {
      const running = page.locator('.leaf.yours img');
      const first = await running.getAttribute('src');
      await expect.poll(() => running.getAttribute('src')).not.toBe(first);
      await button(page, 'Touch to stop the year').click();
      const names = page.locator('.stage .name');
      await expect(names).toHaveCount(2);
      await expect(names.first()).toHaveText(WEEK);
      const companion = (await names.last().textContent())!;
      expect(companion).not.toBe(WEEK);
      const stopped = await running.getAttribute('src');
      await page.waitForTimeout(400);
      expect(await running.getAttribute('src')).toBe(stopped);
      await expectPainted(running);
      await expectFits(page);
      await button(page, 'Read').click();
      await expect(dialog(page).locator('h2')).toHaveText(companion);
      await expect(dialog(page).locator('blockquote cite')).not.toBeEmpty();
      await expect(dialog(page).getByRole('link').last()).toHaveAttribute('href', COMMONS);
      await button(page, 'Back to the pair').click();
      await button(page, 'Draw again').click();
    }
    await button(page, 'Touch to stop the year').click();
    await button(page, 'Put it back').click();
    await expect(page.locator('.leaf.yours')).toHaveCount(0);
    await expect(cardName(page)).toHaveText(WEEK);
  });

  test('a line written on the back of the week is there a year later, above the place for the new one', async ({
    page,
  }) => {
    await openDeck(page, 'year.html', SPRING_NOON);
    await button(page, 'Turn it over').click();
    await expect(dialog(page)).toContainText("Japan's old calendar calls it");
    await dialog(page).evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect(button(page, 'Close')).toBeInViewport({ ratio: 1 });
    await dialog(page).getByRole('textbox').fill('Goldfields all the way to the levee.');
    await button(page, 'Write it here').click();
    await expect(dialog(page).locator('.lines li')).toHaveText(['2026Goldfields all the way to the levee.']);
    await expectFits(page);
    await page.clock.setSystemTime(new Date('2027-04-22T12:00:00-07:00'));
    await page.reload();
    await button(page, 'Turn it over').click();
    await expect(dialog(page).locator('.lines li').first()).toHaveText('2026Goldfields all the way to the levee.');
    await expect(dialog(page).locator('.lines li').last().getByRole('textbox')).toBeVisible();
  });

  test('with reduced motion the companion is the print that was showing when touched', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDeck(page, 'year.html', SPRING_NOON);
    await button(page, 'Draw its companion').click();
    const showing = await page.locator('.leaf.yours img').getAttribute('src');
    await button(page, 'Touch to stop the year').click();
    await expect(page.locator('.stage .name')).toHaveCount(2);
    expect(await page.locator('.leaf.yours img').getAttribute('src')).toBe(showing);
  });
});
