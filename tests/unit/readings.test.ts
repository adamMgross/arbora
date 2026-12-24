import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const content = join(import.meta.dirname, '../../src/content');
const read = <T>(path: string) => parse(readFileSync(join(content, path), 'utf8')) as T;
interface Passage {
  id: string;
  text: string;
  attribution?: string;
  cite?: string;
  checked?: string;
}
const passages = new Map(
  readdirSync(join(content, 'passages'))
    .flatMap((file) => read<Passage[]>(`passages/${file}`))
    .map((p) => [p.id, p]),
);
const [today] = read<Array<{ readings: string[] }>>('today.yml');

describe("today's readings", () => {
  it('each name a passage once', () => {
    expect(today!.readings.filter((id) => !passages.has(id))).toEqual([]);
    expect(new Set(today!.readings).size).toBe(today!.readings.length);
  });

  it('each say whose words they are, without a page heading to lean on', () => {
    const bare = today!.readings.filter((id) => {
      const { cite, attribution } = passages.get(id)!;
      return !/\p{Lu}\p{Ll}+/u.test(cite ?? '') && !/^\*?\p{Lu}\p{Ll}+/u.test(attribution ?? '');
    });
    expect(bare).toEqual([]);
  });

  it('each link only to a canon page that holds them', () => {
    const pages = readdirSync(join(content, 'canon')).map((file) => ({
      id: file.replace('.mdx', ''),
      body: readFileSync(join(content, 'canon', file), 'utf8'),
    }));
    const missing = today!.readings.filter((id) => {
      const page = pages.find((p) => id.startsWith(`${p.id}-`));
      return page && !page.body.includes(`<Passage id="${id}"`);
    });
    expect(missing).toEqual([]);
  });

  it('each have been checked against a source', () => {
    expect(today!.readings.filter((id) => !passages.get(id)!.checked)).toEqual([]);
  });
});
