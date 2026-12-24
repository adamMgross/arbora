import { resolve } from 'node:path';
import { assertSecurityHeaders } from '../../deploy/security-headers.mjs';
import { listPages } from '../parity/site.mjs';
import { expect, test } from './test';

const pages: string[] = listPages(resolve(process.env.E2E_DIR ?? 'dist'));

test('a page, a nested asset, and a missing page all carry the security headers', async ({ request }) => {
  const html = await (await request.get('index.html')).text();
  const asset = html.match(/\/_astro\/[\w.-]+\.js/)![0].slice(1);
  for (const [path, status] of [
    ['index.html', 200],
    [asset, 200],
    ['missing-page', 404],
  ] as const) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(status);
    assertSecurityHeaders((name: string) => response.headers()[name], path);
  }
});

test('every page loads and scrolls to its end under the policy', async ({ page }) => {
  test.setTimeout(120_000);
  expect(pages.length).toBeGreaterThan(20);
  for (const path of pages) {
    const response = await page.goto(path);
    assertSecurityHeaders((name: string) => response!.headers()[name], path);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  }
});

test('markup injected with an inline handler or script does not run, and is reported', async ({ page, violations }) => {
  await page.goto('today.html');
  const ran = await page.evaluate(async () => {
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.body.append(script);
    document.body.insertAdjacentHTML('beforeend', '<button id="x" onclick="window.injected = true"></button>');
    document.getElementById('x')!.click();
    return 'injected' in window;
  });
  expect(ran).toBe(false);
  await expect.poll(() => violations.filter((v) => v.startsWith('script-src')).length).toBe(2);
  violations.length = 0;
});

test.describe('with the service worker', () => {
  test.use({ serviceWorkers: 'allow' });

  test('the worker fetches the fonts and the pictures under its own policy', async ({ page, context }) => {
    const installed = context.waitForEvent('serviceworker');
    await page.goto('index.html');
    const worker = await installed;
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    await worker.evaluate(() => {
      const scope = globalThis as unknown as EventTarget & { refused: string[] };
      scope.refused = [];
      scope.addEventListener('securitypolicyviolation', (e) =>
        scope.refused.push((e as SecurityPolicyViolationEvent).blockedURI),
      );
    });
    await page.goto('oracles.html');
    for (const deck of ['wood', 'sky', 'year']) {
      await page.goto(`${deck}.html`);
      await page.locator('arbora-scene.mounted').waitFor();
    }
    await worker.evaluate(() =>
      Promise.allSettled(['https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'].map((url) => fetch(url))),
    );
    expect(await worker.evaluate(() => (globalThis as unknown as { refused: string[] }).refused)).toEqual([]);
  });
});
