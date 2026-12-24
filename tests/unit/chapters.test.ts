import { describe, expect, it } from 'vitest';
import { chapterPlaces } from '../../src/lib/chapters';

const open = (...ids: string[]) => ids.map((id) => ({ id }));
const rituals = {
  id: 'rituals',
  heading: 'Rituals',
  chapters: [
    { heading: 'The Seasons', open: open('rituals-spring', 'rituals-summer') },
    { open: open('rituals-feasts') },
  ],
};

describe('chapterPlaces', () => {
  it('leads from each chapter to the next, across groups, and stops at the last', () => {
    const places = chapterPlaces([rituals], ['rituals-spring', 'rituals-summer', 'rituals-feasts']);
    expect(places.get('rituals-spring')!.next).toBe('rituals-summer');
    expect(places.get('rituals-summer')!.next).toBe('rituals-feasts');
    expect(places.get('rituals-feasts')!.next).toBeUndefined();
    expect(places.get('rituals-feasts')!.page).toEqual({ id: 'rituals', heading: 'Rituals' });
  });

  it('refuses a chapter that no page opens, since nobody could reach it', () => {
    expect(() => chapterPlaces([rituals], ['rituals-spring', 'rituals-winter'])).toThrow('rituals-winter');
  });

  it('refuses a chapter listed twice', () => {
    const twice = { ...rituals, chapters: [{ open: open('rituals-spring', 'rituals-spring') }] };
    expect(() => chapterPlaces([twice], [])).toThrow('listed twice');
  });

  it('refuses a chapter named for another page, whose menu link would not light up', () => {
    const stray = { ...rituals, chapters: [{ open: open('cosmology-tao') }] };
    expect(() => chapterPlaces([stray], [])).toThrow('not named for it');
  });
});
