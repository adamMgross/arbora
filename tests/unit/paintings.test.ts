import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { readable } from './contrast';

const repo = join(import.meta.dirname, '../..');
const content = join(repo, 'src/content');
interface Painting {
  id: string;
  title: string;
  source: string;
  alt: string;
  ground: string;
  ink: string;
}
const read = <T>(path: string) => parse(readFileSync(join(content, path), 'utf8')) as T;
const paintings = read<Painting[]>('paintings.yml');
const [{ pictures: windows }] = read<[{ pictures: Painting[] }]>('decks/year.yml');
const pagesIn = (dir: string) => readdirSync(join(content, dir)).map((file) => file.replace('.mdx', ''));
const DECKS = ['wood', 'sky', 'year'];

describe('the paintings', () => {
  it('open every page but the three decks, Home, and Today, and nothing else', () => {
    const pages = [
      ...pagesIn('pages').filter((id) => !DECKS.includes(id)),
      ...pagesIn('chapters'),
      ...pagesIn('canon').map((id) => `canon-${id}`),
      'canon',
      'tree',
    ];
    expect(paintings.map((p) => p.id).sort()).toEqual(pages.sort());
  });

  it('each have a committed master, with no strays', () => {
    const dir = join(repo, 'src/assets/paintings');
    for (const { id } of paintings) expect(existsSync(join(dir, `${id}.jpg`)), id).toBe(true);
    expect(readdirSync(dir)).toHaveLength(paintings.length);
  });

  it('never hang one picture twice, nor borrow one from the Year', () => {
    const sources = [...paintings, ...windows].map((p) => p.source);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it.each([...paintings.map((p) => [p.id, p] as const), ...windows.map((p, i) => [`window ${i + 1}`, p] as const)])(
    '%s: its words can be read, small ones included',
    (_id, { ink, ground }) => {
      const { body, quiet } = readable(ink, ground);
      expect(body).toBeGreaterThanOrEqual(7);
      expect(quiet).toBeGreaterThanOrEqual(4.5);
    },
  );
});
