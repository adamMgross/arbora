import assert from 'node:assert/strict';
import { assertSecurityHeaders } from './security-headers.mjs';

const [address, expectedOrigin] = process.argv.slice(2);
const origin = new URL(expectedOrigin).origin;

async function read(path, type) {
  const response = await fetch(new URL(path, address), { redirect: 'error', signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type') ?? '', type, path);
  checkHeaders(response, path);
  return response;
}

function checkHeaders(response, path) {
  assertSecurityHeaders((name) => response.headers.get(name), path);
  assert.doesNotMatch(response.headers.get('server') ?? '', /\d/, `${path}: Server must not name a version`);
}

const page = async (path) => (await read(path, /^text\/html\b/)).text();
const home = await page('/');
assert.equal(home, await page('/index.html'));
assert.ok(home.includes(`content="${origin}/og-image.png"`), 'Open Graph image must use the build origin');
assert.match(home, /href="today\.html"/);
assert.equal(await page('/today'), await page('/today.html'));
assert.equal(await page('/canon-stoics'), await page('/canon-stoics.html'));
console.log('ok: root, static .html routes, and slashless aliases');

const sitemap = await (await read('/sitemap.xml', /xml/)).text();
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
assert.ok(
  routes.some((url) => url.pathname === '/today.html'),
  'Sitemap must list the root-path routes',
);
for (const url of routes) {
  assert.equal(url.origin, origin);
  assert.match(url.pathname, /^\/[\w-]+\.html$/);
}
const robots = await (await read('/robots.txt', /^text\/plain\b/)).text();
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
console.log(`ok: sitemap (${routes.length} routes), robots, and Open Graph use ${origin}`);

const wood = await page('/wood.html');
for (const [html, extension, type] of [
  [home, 'css', /^text\/css\b/],
  [home, 'js', /javascript/],
  [wood, 'webp', /^image\/webp\b/],
]) {
  const asset = html.match(new RegExp(`/_astro/[\\w.-]+\\.[\\w-]+\\.${extension}\\b`))?.[0];
  assert.ok(asset, `Expected root-path hashed ${extension} asset`);
  assert.ok((await (await read(asset, type)).arrayBuffer()).byteLength > 0, asset);
  console.log(`ok: ${asset}`);
}
await (await read('/sw.js', /javascript/)).arrayBuffer();
for (const path of ['/arbora/', '/_astro/missing.js', '/missing-page']) {
  const response = await fetch(new URL(path, address), { redirect: 'error', signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 404, path);
  checkHeaders(response, path);
}
console.log('ok: service worker and HTTP 404 for missing routes and assets');
console.log('ok: security headers on every response, errors included');
