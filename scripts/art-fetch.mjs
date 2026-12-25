import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';

const API = 'https://commons.wikimedia.org/w/api.php';
const AGENT = 'ArboraArtFetch/1.0 (https://github.com/adamMgross/arbora)';
const MAX_TRIES = 6;
const DEFAULT_WAIT_S = 10;
const CARD = { source: 3840, width: 2600, height: 1600 };
const STAGE = { source: 3840, width: 2600, height: 1600, minWidth: 1200 };

async function politely(url) {
  for (let tries = 1; ; tries++) {
    const response = await fetch(url, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(60_000) });
    if (response.ok) return response;
    if (response.status !== 429 || tries === MAX_TRIES)
      throw new Error(`Download failed (${response.status}) for ${url}`);
    const seconds = Number(response.headers.get('retry-after')) || DEFAULT_WAIT_S;
    console.log(`Commons asks us to wait ${seconds} seconds`);
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  }
}

export function cropRegion(width, height, trim = {}) {
  const { top = 0, right = 0, bottom = 0, left = 0 } = trim;
  const region = {
    left: Math.round((width * left) / 100),
    top: Math.round((height * top) / 100),
    width: Math.round((width * (100 - left - right)) / 100),
    height: Math.round((height * (100 - top - bottom)) / 100),
  };
  if (region.width <= 0 || region.height <= 0) throw new Error(`The trim leaves nothing left of the picture`);
  return region;
}

export function masterSize({ width, height }, limit) {
  const inside = Math.min(limit.width / width, limit.height / height);
  const scale = Math.min(1, Math.max(inside, (limit.minWidth ?? 0) / width));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export function commonsTitle(source) {
  const match = /^https:\/\/commons\.wikimedia\.org\/wiki\/(File:.+)$/.exec(source);
  if (!match) throw new Error(`Not a Commons file page: ${source}`);
  return decodeURIComponent(match[1]).replace(/_/g, ' ');
}

async function sourceUrl(source, sourceWidth) {
  const query = new URLSearchParams({
    action: 'query',
    format: 'json',
    prop: 'imageinfo',
    iiprop: 'url|size',
    iiurlwidth: String(sourceWidth),
    titles: commonsTitle(source),
  });
  const response = await politely(`${API}?${query}`);
  const page = Object.values((await response.json()).query.pages)[0];
  const info = page.imageinfo?.[0];
  if (!info) throw new Error(`Commons has no file for ${source}`);
  return info.width > sourceWidth ? info.thumburl : info.url;
}

async function writeMaster(picture, out, size) {
  const response = await politely(await sourceUrl(picture.source, size.source));
  const original = sharp(Buffer.from(await response.arrayBuffer())).rotate();
  const { width, height } = await original.metadata();
  const region = cropRegion(width, height, picture.trim);
  await original
    .extract(region)
    .resize({ ...masterSize(region, size), fit: 'fill' })
    .flatten({ background: '#ffffff' })
    .toColorspace('srgb')
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(out);
}

export const windowId = (index) => `p${String(index + 1).padStart(2, '0')}`;

export function deckPictures(deck, yamlText) {
  const entries = parse(yamlText);
  if (deck === 'year') return (entries[0].pictures ?? []).map((picture, i) => ({ id: windowId(i), picture }));
  return entries.flatMap((entry) => (entry.picture ? [{ id: entry.id, picture: entry.picture }] : []));
}

export const paintingPictures = (yamlText) => parse(yamlText).map((picture) => ({ id: picture.id, picture }));

function sourceOf(set) {
  const read = (path) => readFileSync(`src/content/${path}.yml`, 'utf8');
  if (set === 'stage') {
    return { dir: 'src/assets/stage', size: STAGE, entries: deckPictures('year', read('decks/year')) };
  }
  if (set === 'year') throw new Error('The Year shows the stage pictures. Run npm run art:fetch stage.');
  if (set === 'paintings') {
    return { dir: 'src/assets/paintings', size: STAGE, entries: paintingPictures(read('paintings')) };
  }
  return { dir: join('src/assets/decks', set), size: CARD, entries: deckPictures(set, read(`decks/${set}`)) };
}

function contactSheet(dir, deck, entries) {
  const cells = entries
    .map(
      ({ id, picture }) =>
        `<figure><img src="../${dir}/${id}.jpg"><figcaption>${id}<br>${picture.title}</figcaption></figure>`,
    )
    .join('');
  return `<!doctype html><meta charset="utf-8"><title>${deck} masters</title><style>body{font:13px system-ui;display:flex;flex-wrap:wrap;gap:12px}figure{margin:0;width:220px}img{width:100%}</style>${cells}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const decks = args.filter((a) => !a.startsWith('--'));
  for (const deck of decks) {
    const { dir, size, entries } = sourceOf(deck);
    mkdirSync(dir, { recursive: true });
    let written = 0;
    for (const { id, picture } of entries) {
      const out = join(dir, `${id}.jpg`);
      if (existsSync(out) && !force) continue;
      await writeMaster(picture, out, size);
      written++;
      console.log(`${deck}: ${id}`);
    }
    mkdirSync('.art', { recursive: true });
    writeFileSync(join('.art', `${deck}.html`), contactSheet(dir, deck, entries));
    console.log(`${deck}: ${written} written, ${entries.length} in all, contact sheet at .art/${deck}.html`);
  }
}
