import { routes } from './routes';
import type { TocItem } from './toc';

export interface CanonData {
  heading: string;
  label?: string;
  subtitle: string;
  description: string;
  ogDescription: string;
  toc?: TocItem[];
  parent?: { id: string };
}

export interface CanonEntry {
  id: string;
  data: CanonData;
}

export interface CanonLink {
  label: string;
  href: string;
}

const ORDER = [
  'philosophy',
  'stoics',
  'daoism',
  'buddhism',
  'upanishads',
  'jewish-wisdom',
  'mystics',
  'fragments',
  'poetry',
  'prayers',
  'ancestral',
  'science',
  'companions',
];

export function inCanonOrder<T extends { id: string }>(all: T[]): T[] {
  const lost = all.filter(({ id }) => !ORDER.includes(id)).map(({ id }) => id);
  if (lost.length > 0) throw new Error(`The Canon has no door to: ${lost.join(', ')}`);
  return ORDER.flatMap((id) => all.filter((entry) => entry.id === id));
}

export const canonPageOf = (passageId: string, all: CanonEntry[]) =>
  all.find(({ id }) => passageId.startsWith(`${id}-`));

export const canonHref = (id: string) => `canon-${id}.html`;

export const labelOf = (entry: CanonEntry) => entry.data.label ?? entry.data.heading;
const linkTo = (entry: CanonEntry): CanonLink => ({ label: labelOf(entry), href: canonHref(entry.id) });

export function canonPageProps(entry: CanonEntry, all: CanonEntry[]) {
  const ordered = inCanonOrder(all);
  const at = ordered.findIndex(({ id }) => id === entry.id);
  const parentId = entry.data.parent?.id;
  const parent = ordered.find(({ id }) => id === parentId);
  if (parentId && !parent) throw new Error(`Canon entry "${entry.id}" references missing entry "${parentId}"`);
  const { heading, subtitle, description, ogDescription, toc } = entry.data;
  const title = `${heading} — Arbora`;
  const before = [...new Set([ordered[at - 1], parent])].filter((e) => e !== undefined);
  return {
    id: `canon-${entry.id}`,
    head: { title, ogTitle: title, description, ogDescription },
    heading,
    subtitle,
    toc,
    back: [...before.map(linkTo), routes.canon],
    next: ordered[at + 1] && linkTo(ordered[at + 1]),
  };
}
