import { describe, expect, it } from 'vitest';
import { pickFrom, pickOther, shuffled } from '../../src/lib/draw';

const pool = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('drawing by chance', () => {
  it('shuffles without losing or repeating anything, and leaves the pool alone', () => {
    const numbers = [1, 2, 3, 4, 5];
    expect(shuffled(numbers, () => 0).sort()).toEqual(numbers);
    expect(shuffled(numbers, () => 0)).not.toEqual(numbers);
    expect(numbers).toEqual([1, 2, 3, 4, 5]);
  });

  it('picks from the whole pool, first to last', () => {
    expect(pickFrom(pool, () => 0).id).toBe('a');
    expect(pickFrom(pool, () => 0.999).id).toBe('c');
  });

  it('never repeats the last one when another is there, and still draws from a pool of one', () => {
    for (let i = 0; i < 20; i++) expect(pickOther(pool, 'b', () => i / 20).id).not.toBe('b');
    expect(pickOther([{ id: 'only' }], 'only', () => 0.5).id).toBe('only');
  });
});
