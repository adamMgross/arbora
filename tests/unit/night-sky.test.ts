import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import {
  CALIFORNIA,
  facingFor,
  FIGURES,
  fullestView,
  keepApart,
  nightOf,
  nightSky,
  onScreen,
  standings,
  type Horizon,
} from '../../src/lib/night-sky';
import { altaz, sun } from '../../src/lib/sky-math';

const plates: Array<{ id: string; kind: string }> = parse(
  readFileSync(join(import.meta.dirname, '../../src/content/decks/sky.yml'), 'utf8'),
);
const STAR_FIGURES = plates
  .filter((p) => p.kind === 'stars' && p.id !== 'milkyway' && p.id !== 'falling')
  .map((p) => p.id as keyof typeof FIGURES);

const NIGHT = new Date('2026-10-18T21:00:00-07:00');
const NOON = new Date('2026-10-18T12:00:00-07:00');
const HORIZON: Horizon = { width: 1840, top: 150, bottom: 640, facing: 180 };

const sunAltitude = (at: Date, { lat, lon }: { lat: number; lon: number }) => {
  const { ra, dec } = sun(at);
  return altaz(ra, dec, at, lat, lon).alt;
};

describe('the night the deck opens on', () => {
  it('is this minute when it is already dark', () => {
    expect(nightOf(NIGHT, CALIFORNIA)).toEqual(NIGHT);
  });

  it('is the first full dark of the evening when opened by day', () => {
    const night = nightOf(NOON, CALIFORNIA);
    expect(night.getTime()).toBeGreaterThan(NOON.getTime());
    expect(night.getTime() - NOON.getTime()).toBeLessThan(9 * 3600000);
    expect(sunAltitude(night, CALIFORNIA)).toBeLessThanOrEqual(-12);
  });

  it('is the darkest the day has where the sun never sets far enough', () => {
    const arctic = { lat: 69, lon: 19 };
    const night = nightOf(new Date('2026-06-21T10:00:00Z'), arctic);
    expect(nightSky(night, arctic).lights.length).toBeGreaterThan(3);
  });
});

describe('the lights', () => {
  it('are only what stands above the horizon, and never the Sun', () => {
    const { lights } = nightSky(NIGHT, CALIFORNIA);
    expect(lights.length).toBeGreaterThan(5);
    for (const l of lights) expect(l.alt, l.id).toBeGreaterThan(2);
    expect(lights.some((l) => l.id === 'sun')).toBe(false);
  });

  it('leave at least six cards to touch on any night of the year', () => {
    const ids = new Set(plates.map((p) => p.id));
    for (let day = 0; day < 365; day += 5) {
      const night = nightOf(new Date(Date.UTC(2026, 0, 1 + day, 20)), CALIFORNIA);
      const cards = nightSky(night, CALIFORNIA).lights.filter((l) => ids.has(l.id));
      expect(cards.length, night.toISOString()).toBeGreaterThanOrEqual(6);
    }
  });

  it('give every star card a night of the year when it can be touched over California', () => {
    const seen = new Set<string>();
    for (let month = 0; month < 12; month++)
      for (const hour of [3, 6, 9, 12])
        for (const l of nightSky(nightOf(new Date(Date.UTC(2026, month, 14, hour)), CALIFORNIA), CALIFORNIA).lights)
          seen.add(l.id);
    for (const { id, kind } of plates) if (kind === 'stars') expect(seen, id).toContain(id);
  });

  it('leave a sign and a state for all seven heavens in the record of a kept line', () => {
    const lines = standings(nightSky(NIGHT, CALIFORNIA));
    expect(lines.map((l) => l.id)).toEqual(['moon', 'mercury', 'venus', 'sun', 'mars', 'jupiter', 'saturn']);
    expect(lines.find((l) => l.id === 'sun')?.state).toBe('below the horizon');
    expect(lines.find((l) => l.id === 'moon')?.phase).toBeTruthy();
  });

  it('have a figure for every star card, with its lines and center among its stars', () => {
    for (const id of STAR_FIGURES) {
      const figure = FIGURES[id];
      expect(figure, id).toBeDefined();
      expect(figure.stars[figure.center], id).toBeDefined();
    }
  });
});

describe('the sky on the screen', () => {
  it('puts south in the middle for a northern reader and north in the middle for a southern one', () => {
    expect(onScreen({ alt: 0, az: 180 }, HORIZON)).toEqual([920, 640]);
    expect(onScreen({ alt: 90, az: 180 }, HORIZON)).toEqual([920, 150]);
    expect(onScreen({ alt: 0, az: 90 }, HORIZON)[0]).toBeLessThan(920);
    const facing = facingFor({ lat: -33.9, lon: 151.2 });
    expect(onScreen({ alt: 0, az: 0 }, { ...HORIZON, facing })[0]).toBe(920);
  });

  it('keeps every pair of lights far enough apart for a thumb, all year', () => {
    for (let month = 0; month < 12; month++) {
      const night = nightOf(new Date(Date.UTC(2026, month, 20, 5)), CALIFORNIA);
      const points = nightSky(night, CALIFORNIA).lights.map((l) => onScreen(l, HORIZON));
      const spots = keepApart(points, 52, HORIZON);
      for (const [i, a] of spots.entries()) {
        expect(a[0]).toBeGreaterThanOrEqual(26);
        expect(a[0]).toBeLessThanOrEqual(1840 - 26);
        for (const b of spots.slice(i + 1)) expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(48);
      }
    }
  });

  it('leaves lights that already stand apart where they are', () => {
    const points: Array<[number, number]> = [
      [300, 300],
      [500, 400],
    ];
    expect(keepApart(points, 52, HORIZON)).toEqual(points);
  });

  it('opens looking at the part of the sky that holds the most lights', () => {
    const left = fullestView([100, 900, 950, 1000, 1700], 390, 1840);
    for (const x of [900, 950, 1000]) expect(x > left && x < left + 390).toBe(true);
    expect(fullestView([], 390, 1840)).toBe(725);
  });
});

describe('the fixed stars', () => {
  const ids = (date: Date) => nightSky(date, CALIFORNIA).lights.map((b) => b.id);

  it('raises the summer figures on a July night and the winter figures on a January night', () => {
    const summer = ids(new Date('2026-07-10T22:30:00-07:00'));
    for (const id of ['swan', 'scorpion', 'archer', 'weaver', 'herdsman']) expect(summer).toContain(id);
    for (const id of ['orion', 'bull', 'twins', 'dogstar']) expect(summer).not.toContain(id);
    const winter = ids(new Date('2026-01-15T22:00:00-08:00'));
    for (const id of ['orion', 'bull', 'twins', 'dogstar', 'pleiades']) expect(winter).toContain(id);
    for (const id of ['scorpion', 'archer']) expect(winter).not.toContain(id);
  });

  it('keeps the Queen up all night, since she circles the pole', () => {
    for (const hour of ['18', '21', '00', '03']) {
      const day = hour < '12' ? '16' : '15';
      expect(ids(new Date(`2026-01-${day}T${hour}:00:00-08:00`))).toContain('queen');
    }
  });

  it('shows the falling stars only inside the August and December windows', () => {
    expect(ids(new Date('2026-08-12T23:00:00-07:00'))).toContain('falling');
    expect(ids(new Date('2026-12-14T23:00:00-08:00'))).toContain('falling');
    expect(ids(new Date('2026-10-18T23:00:00-07:00'))).not.toContain('falling');
    expect(ids(new Date('2026-09-01T23:00:00-07:00'))).not.toContain('falling');
  });

  it('places the December radiant beside the Twins and the August radiant in the north', () => {
    const dec = nightSky(new Date('2026-12-14T23:00:00-08:00'), CALIFORNIA).lights;
    const [twins, falling] = ['twins', 'falling'].map((id) => dec.find((l) => l.id === id)!);
    expect(Math.abs(twins!.alt - falling!.alt)).toBeLessThan(12);
    const aug = nightSky(new Date('2026-08-12T23:00:00-07:00'), CALIFORNIA).lights.find((l) => l.id === 'falling')!;
    expect(aug.az > 300 || aug.az < 90).toBe(true);
  });
});
