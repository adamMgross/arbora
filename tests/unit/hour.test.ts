import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { greetingSeason, hourOf } from '../../src/lib/hour';
import { placeFromClock } from '../../src/lib/place';
import type { SolarTerm } from '../../src/lib/year-windows';

process.env.TZ = 'America/Los_Angeles';

const [year] = parse(readFileSync(join(import.meta.dirname, '../../src/content/decks/year.yml'), 'utf8')) as Array<{
  terms: SolarTerm[];
}>;
const terms = year!.terms;
const SAN_FRANCISCO = { lat: 37.8, lon: -122.4 };
const at = (iso: string) => hourOf(new Date(iso), SAN_FRANCISCO, terms);

describe('hourOf', () => {
  it.each([
    ['2026-12-23T03:00:00-08:00', 'night'],
    ['2026-12-23T07:20:00-08:00', 'dawn'],
    ['2026-12-23T10:00:00-08:00', 'morning'],
    ['2026-12-23T14:00:00-08:00', 'afternoon'],
    ['2026-12-23T16:50:00-08:00', 'dusk'],
    ['2026-12-23T21:00:00-08:00', 'night'],
    ['2026-06-21T05:45:00-07:00', 'dawn'],
    ['2026-06-21T19:30:00-07:00', 'afternoon'],
    ['2026-06-21T20:40:00-07:00', 'dusk'],
  ])('reads %s in San Francisco as %s, from the height of the sun', (iso, part) => {
    expect(at(iso).part).toBe(part);
  });

  it('agrees with the Year about the window, so the two pages never name different days', () => {
    expect(at('2026-12-23T21:00:00-08:00').window).toBe(63);
    expect(at('2026-02-10T12:00:00-08:00').window).toBe(1);
  });

  it('knows a full moon, and does not call the nights a week either side full', () => {
    expect(at('2026-12-23T21:00:00-08:00').fullMoon).toBe(true);
    expect(at('2026-12-16T21:00:00-08:00').fullMoon).toBe(false);
    expect(at('2026-12-30T21:00:00-08:00').fullMoon).toBe(false);
  });
});

describe('greetingSeason', () => {
  it('turns with the solar terms, so February 10 is already spring as the Year has it', () => {
    expect(greetingSeason(at('2026-02-03T12:00:00-08:00').window)).toBe('winter');
    expect(greetingSeason(at('2026-02-04T12:00:00-08:00').window)).toBe('spring');
    expect(greetingSeason(at('2026-05-05T12:00:00-07:00').window)).toBe('summer');
    expect(greetingSeason(at('2026-08-08T12:00:00-07:00').window)).toBe('autumn');
    expect(greetingSeason(at('2026-11-07T12:00:00-08:00').window)).toBe('winter');
  });
});

describe('placeFromClock', () => {
  it('guesses the same longitude in summer and winter, so daylight saving does not move the reader', () => {
    expect(placeFromClock(new Date('2026-01-15T12:00:00Z')).lon).toBe(-120);
    expect(placeFromClock(new Date('2026-07-15T12:00:00Z')).lon).toBe(-120);
  });
});
