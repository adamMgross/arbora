import type { Place } from './place';
import { altaz, moonPhase, sun } from './sky-math';
import { windowFor, type SolarTerm } from './year-windows';

export type PartOfDay = 'night' | 'dawn' | 'morning' | 'afternoon' | 'dusk';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface Hour {
  window: number;
  part: PartOfDay;
  fullMoon: boolean;
}

const TWILIGHT_DEGREES = 6;
const FULL_PERCENT = 98;
const TEN_MINUTES = 600_000;
const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const WINDOWS_PER_SEASON = 18;

function sunHeight(date: Date, { lat, lon }: Place): number {
  const { ra, dec } = sun(date);
  return altaz(ra, dec, date, lat, lon).alt;
}

function partOfDay(date: Date, place: Place): PartOfDay {
  const height = sunHeight(date, place);
  if (height < -TWILIGHT_DEGREES) return 'night';
  const rising = sunHeight(new Date(date.getTime() + TEN_MINUTES), place) > height;
  if (height < TWILIGHT_DEGREES) return rising ? 'dawn' : 'dusk';
  return rising ? 'morning' : 'afternoon';
}

export const hourOf = (date: Date, place: Place, terms: SolarTerm[]): Hour => ({
  window: windowFor(date, terms),
  part: partOfDay(date, place),
  fullMoon: moonPhase(date).pct >= FULL_PERCENT,
});

export const greetingSeason = (window: number): Season => SEASONS[Math.floor(window / WINDOWS_PER_SEASON)]!;
