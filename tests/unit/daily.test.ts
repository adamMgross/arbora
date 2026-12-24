import { describe, expect, it } from 'vitest';
import { dayOfYear, pickIndex } from '../../src/lib/daily';

process.env.TZ = 'America/Los_Angeles';

// Oracle: the day-number formula kept verbatim, so any change in dayOfYear output is detected, including the DST hour.
const legacyDayOfYear = (now: Date) =>
  Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);

describe('dayOfYear', () => {
  it('matches the legacy inline formula at every 97 minutes across two years, including every DST boundary', () => {
    const start = new Date('2025-12-30T00:00:00-08:00').getTime();
    const end = new Date('2027-01-02T00:00:00-08:00').getTime();
    for (let t = start; t < end; t += 97 * 60_000) {
      const now = new Date(t);
      expect(dayOfYear(now), now.toISOString()).toBe(legacyDayOfYear(now));
    }
  });

  it('counts local noon on January 1 as day 1 and advances by one each day', () => {
    expect(dayOfYear(new Date('2026-01-01T12:00:00-08:00'))).toBe(1);
    expect(dayOfYear(new Date('2026-01-02T12:00:00-08:00'))).toBe(2);
    expect(dayOfYear(new Date('2026-12-31T12:00:00-08:00'))).toBe(365);
  });
});

describe('pickIndex', () => {
  it('cycles through a pool by day number', () => {
    expect([0, 1, 2, 3, 4, 5].map((day) => pickIndex(day, 3))).toEqual([0, 1, 2, 0, 1, 2]);
  });
});
