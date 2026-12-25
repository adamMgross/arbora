import { describe, expect, it } from 'vitest';
import type { Circle } from '../../src/lib/decks';
import { dealHand, HAND, inPlace, lastKept } from '../../src/lib/wood-spread';

const card = (circle: Circle, name: string) => ({ circle, name });
const DECK = (['Elder', 'Spirit', 'Passage'] as const).flatMap((circle) =>
  Array.from({ length: 10 }, (_, i) => card(circle, `${circle} ${i}`)),
);
const steps = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length]!;
};

describe('the hand', () => {
  it('holds thirteen different cards from any circle on a first draw', () => {
    const hand = dealHand(DECK, [], steps(0.1, 0.7, 0.4, 0.9, 0.2));
    expect(hand).toHaveLength(HAND);
    expect(new Set(hand).size).toBe(HAND);
  });

  it('leaves out the circles already on the table, so a spread never repeats a position', () => {
    const hand = dealHand(DECK, ['Elder', 'Passage'], steps(0.3, 0.8));
    expect(new Set(hand.map((c) => c.circle))).toEqual(new Set(['Spirit']));
  });

  it('holds every card of a circle that has fewer than thirteen', () => {
    expect(dealHand(DECK, ['Elder', 'Passage'], steps(0.5))).toHaveLength(10);
  });

  it('can put any card of the deck under the first back', () => {
    const firsts = new Set<string>();
    for (let seed = 0; seed < 3000; seed++) {
      let state = seed;
      const random = () => {
        state = (state * 1103515245 + 12345) % 2147483648;
        return state / 2147483648;
      };
      firsts.add(dealHand(DECK, [], random)[0]!.name);
    }
    expect(firsts.size).toBe(DECK.length);
  });
});

describe('the spread', () => {
  it('lays the cards out as where you stand, what meets you, what is happening, whatever order they came in', () => {
    const drawn = [card('Passage', 'c'), card('Elder', 'a'), card('Spirit', 'b')];
    expect(inPlace(drawn).map((c) => c.name)).toEqual(['a', 'b', 'c']);
    expect(drawn[0]!.name).toBe('c');
  });
});

describe('the last line kept', () => {
  it('skips lines left on a branch, empty lines, and other records', () => {
    const entries = [
      { iso: '1', cards: { Elder: 'a' }, line: 'first kept', status: 'kept', outcome: '' },
      { iso: '2', cards: { Elder: 'b' }, line: 'hung up', status: 'branch', outcome: '' },
      { iso: '3', cards: { Elder: 'c' }, line: '', status: 'kept', outcome: '' },
      { iso: '4', text: 'not a wood entry' },
    ];
    expect(lastKept(entries)).toEqual({ index: 0, entry: entries[0] });
    expect(lastKept([])).toBeNull();
  });
});
