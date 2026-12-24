import { expect, test } from './test';

test.use({ serviceWorkers: 'allow' });

test('the installed worker serves pages offline and keeps exactly one arbora cache', async ({ page, context }) => {
  await page.goto('today.html');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

  await context.setOffline(true);
  await page.goto('cosmology.html');
  await expect(page.locator('h1')).toHaveText('Cosmology');

  const caches = await page.evaluate(() => globalThis.caches.keys());
  expect(caches).toHaveLength(1);
  expect(caches[0]).toMatch(/^arbora-[0-9a-f]{10}$/);
});

test('a page saved before a release gives way to the new one when online, and still serves offline', async ({
  page,
  context,
}) => {
  await page.goto('today.html');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
  await page.evaluate(async () => {
    const [name] = await caches.keys();
    const old = new Response('<h1>The old page</h1>', { headers: { 'Content-Type': 'text/html' } });
    await (await caches.open(name!)).put('cosmology.html', old);
  });

  await page.goto('cosmology.html');
  await expect(page.locator('h1')).toHaveText('Cosmology');

  await context.setOffline(true);
  await page.goto('cosmology.html');
  await expect(page.locator('h1')).toHaveText('The old page');
});
