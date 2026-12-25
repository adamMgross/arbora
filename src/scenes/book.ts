import type { CardPicture, DeckPassage, Focus } from '../lib/decks';
import { esc } from '../lib/svg';

export const passageHtml = (p: DeckPassage): string =>
  `<blockquote><p>${p.html}</p><cite>${p.attributionHtml}</cite></blockquote>`;

export const credit = ({ title, artist, year, source }: CardPicture): string =>
  `<p class="small">Picture: <a href="${esc(source)}" target="_blank" rel="noopener">${esc(title)}</a>, ${esc(artist)}, ${esc(year)}</p>`;

const img = (p: CardPicture, sizes: string, rest: string): string =>
  `<img src="${p.src}" srcset="${p.srcset}" sizes="${sizes}" alt="${esc(p.alt)}" decoding="async" ${rest}>`;

export const cropped = (p: CardPicture, [x, y]: Focus, box: { width: string; height: string }): string =>
  img(
    p,
    `max(${box.width}, calc(${box.height} * ${(p.width / p.height).toFixed(3)}))`,
    `class="crop" style="object-position:${x}% ${y}%"`,
  );

export const whole = (p: CardPicture): string =>
  img(p, '(max-width: 700px) 100vw, 700px', `class="whole" width="${p.width}" height="${p.height}"`);

export const niceDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export const keepForm = (keep: string, release: string): string =>
  `<form class="keep"><label>One line, in your own words<textarea name="line" rows="2"></textarea></label><div class="acts"><button value="keep">${esc(keep)}</button><button class="quiet" value="release">${esc(release)}</button></div></form>`;

export const question = (text: string): string => `<p class="big">${esc(text)}</p>`;

export function readData<T>(root: HTMLElement): T {
  const script = root.querySelector('script[type="application/json"]');
  if (!script) throw new Error('A scene needs its data script');
  return JSON.parse(script.textContent ?? '') as T;
}

export function find<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element ${selector}`);
  return el;
}

export function make<T extends Element = HTMLElement>(html: string): T {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild as T;
}
