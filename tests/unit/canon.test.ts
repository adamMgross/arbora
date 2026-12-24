import { describe, expect, it } from 'vitest';
import { canonPageProps, inCanonOrder, type CanonEntry } from '../../src/lib/canon';

const entry = (id: string, data: Partial<CanonEntry['data']> = {}): CanonEntry => ({
  id,
  data: { heading: `Heading ${id}`, subtitle: 's', description: 'd', ogDescription: 'o', ...data },
});

describe('canonPageProps', () => {
  const philosophy = entry('philosophy', { heading: 'Classical Philosophy & Sacred Texts' });
  const stoics = entry('stoics', { parent: { id: 'philosophy' } });
  const fragments = entry('fragments', { label: 'Fragments', parent: { id: 'philosophy' } });
  const all = [fragments, philosophy, stoics];

  it('derives the page title and og title from the heading', () => {
    const { head } = canonPageProps(stoics, all);
    expect(head.title).toBe('Heading stoics — Arbora');
    expect(head.ogTitle).toBe(head.title);
  });

  it('leads back to the page before, the parent, and the Canon, leaving out what is absent', () => {
    const canon = { label: 'Canon', href: 'canon.html' };
    const parent = { label: 'Classical Philosophy & Sacred Texts', href: 'canon-philosophy.html' };
    expect(canonPageProps(fragments, all).back).toEqual([
      { label: 'Heading stoics', href: 'canon-stoics.html' },
      parent,
      canon,
    ]);
    expect(canonPageProps(stoics, all).back).toEqual([parent, canon]);
    expect(canonPageProps(philosophy, all).back).toEqual([canon]);
  });

  it('leads on to the next page by its short label, or nowhere at the end', () => {
    expect(canonPageProps(stoics, all).next).toEqual({ label: 'Fragments', href: 'canon-fragments.html' });
    expect(canonPageProps(fragments, all).next).toBeUndefined();
  });

  it('walks from the first page to the last without a gap', () => {
    const seen = [canonPageProps(philosophy, all)];
    for (let next = seen[0].next; next; next = seen.at(-1)!.next)
      seen.push(
        canonPageProps(
          all.find(({ id }) => next!.href === `canon-${id}.html`)!,
          all,
        ),
      );
    expect(seen.map(({ id }) => id)).toEqual(['canon-philosophy', 'canon-stoics', 'canon-fragments']);
  });

  it('throws when a parent does not exist', () => {
    const orphan = entry('stoics', { parent: { id: 'missing' } });
    expect(() => canonPageProps(orphan, [orphan])).toThrow('missing');
  });
});

describe('inCanonOrder', () => {
  it('refuses a page that has no place in the Canon', () => {
    expect(() => inCanonOrder([entry('stoics'), entry('druids')])).toThrow('The Canon has no door to: druids');
  });
});
