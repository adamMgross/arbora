import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { portionProblem, type PortionRecord } from '../../src/lib/portions';

const content = join(import.meta.dirname, '../../src/content');
const read = <T>(path: string) => parse(readFileSync(join(content, path), 'utf8')) as T;
const portions = read<PortionRecord[]>('portions.yml');
const passages = new Map(
  readdirSync(join(content, 'passages'))
    .flatMap((file) => read<Array<{ id: string; text: string; checked?: string }>>(`passages/${file}`))
    .map((p) => [p.id, p]),
);

const channel = (hex: string, at: number) => {
  const c = parseInt(hex.slice(at, at + 2), 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};
const mix = (ink: string, ground: string, share: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(ink.slice(i, i + 2), 16) * share + parseInt(ground.slice(i, i + 2), 16) * (1 - share))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

describe('the portions', () => {
  it('fill the twelve windows from the longest night into spring, and the equinox', () => {
    expect(portions.map((p) => p.window)).toEqual([64, 65, 66, 67, 68, 69, 70, 71, 72, 1, 2, 3, 10]);
  });

  it.each(portions.map((p) => [p.id, p] as const))('%s pairs two checked voices', (_id, portion) => {
    expect(portionProblem(portion, passages)).toBeNull();
  });

  it.each(portions.map((p) => [p.id, p] as const))('%s can be read, small text included', (_id, { ink, ground }) => {
    expect(contrast(ink, ground)).toBeGreaterThanOrEqual(7);
    expect(contrast(mix(ink, ground, 0.78), ground)).toBeGreaterThanOrEqual(4.5);
  });

  it('never use one passage twice', () => {
    const used = portions.flatMap((p) => [p.text.passage, p.answer.passage]);
    expect(new Set(used).size).toBe(used.length);
  });
});

describe('portionProblem', () => {
  const [sample] = portions as [PortionRecord];
  it('refuses a tradition that answers itself', () => {
    const answer = { ...sample.answer, tradition: sample.text.tradition };
    expect(portionProblem({ ...sample, answer }, passages)).toContain('answers itself');
  });
  it('refuses a passage that nobody has checked against a source', () => {
    const unchecked = new Map(passages).set(sample.text.passage, { id: sample.text.passage, text: 'x' });
    expect(portionProblem(sample, unchecked)).toContain('no checked source');
  });
  it('refuses a passage that does not exist', () => {
    expect(portionProblem(sample, new Map())).toContain('Unknown passage');
  });
});
