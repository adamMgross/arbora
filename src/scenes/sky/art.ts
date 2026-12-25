import { onScreen, type Horizon, type NightSky } from '../../lib/night-sky';
import type { MoonPhase } from '../../lib/sky-math';
import { f } from '../../lib/svg';

const RIVER_FADES = [50, 76] as const;
const fading = (alt: number) => Math.min(1, Math.max(0, (RIVER_FADES[1] - alt) / (RIVER_FADES[1] - RIVER_FADES[0])));

export function starfield(sky: NightSky, horizon: Horizon, height: number): string {
  const at = (aa: { alt: number; az: number }) => onScreen(aa, horizon).map(f) as [number, number];
  const dot = (aa: { alt: number; az: number }, r: number, opacity: number) => {
    const [x, y] = at(aa);
    return `<circle cx="${x}" cy="${y}" r="${f(r)}" opacity="${opacity}"/>`;
  };
  const river = sky.milkyWay.map((aa) => {
    const [x, y] = at(aa);
    return `<circle cx="${x}" cy="${y}" r="80" opacity="${f(fading(aa.alt))}"/>`;
  });
  return `<svg class="stars" width="${horizon.width}" height="${height}" viewBox="0 0 ${horizon.width} ${height}" aria-hidden="true"><defs><radialGradient id="river"><stop offset="0" stop-color="currentColor" stop-opacity=".075"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs><g fill="url(#river)">${river.join('')}</g><g fill="currentColor">${sky.fieldStars.map((s) => dot(s, s.size, 0.6)).join('')}${sky.figureStars.map((s) => dot(s, 1.7, 0.95)).join('')}</g></svg>`;
}

const open = '<svg viewBox="-24 -24 48 48" aria-hidden="true">';

export const starGlyph = (): string =>
  `${open}<circle class="halo" r="15"/><path d="M0-17 2.6-2.6 17 0 2.6 2.6 0 17-2.6 2.6-17 0-2.6-2.6Z"/><circle class="heart" r="3.4"/></svg>`;

export const sunGlyph = (): string => {
  const rays = Array.from({ length: 13 }, (_, i) => `<path d="M0-11V-21" transform="rotate(${-90 + i * 15})"/>`).join(
    '',
  );
  return `${open}<circle class="halo" r="22"/><g class="rays">${rays}</g><path d="M-9 0A9 9 0 0 1 9 0Z"/></svg>`;
};

export function moonGlyph({ age, pct, waxing }: MoonPhase): string {
  const r = 15;
  const rx = f(Math.abs(Math.cos((2 * Math.PI * age) / 29.530588853)) * r);
  const limb = waxing ? 1 : 0;
  const inner = pct < 50 === waxing ? 0 : 1;
  return `${open}<circle class="halo" r="22"/><circle class="dark" r="${r}"/><path d="M0-${r}A${r} ${r} 0 0 ${limb} 0 ${r}A${rx} ${r} 0 0 ${inner} 0-${r}Z"/></svg>`;
}
