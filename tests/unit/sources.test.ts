import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const TRADITIONS = [
  'ancestral',
  'buddhism',
  'daoism',
  'fragments',
  'jewish-wisdom',
  'mystics',
  'philosophy',
  'portions',
  'readings',
  'stoics',
  'upanishads',
];

describe('the canon', () => {
  it.each(TRADITIONS)('says where every line in %s was checked', (file) => {
    const path = join(import.meta.dirname, `../../src/content/passages/${file}.yml`);
    const passages = parse(readFileSync(path, 'utf8')) as Array<{ id: string; checked?: string }>;
    expect(passages.filter((p) => !p.checked).map((p) => p.id)).toEqual([]);
  });
});
