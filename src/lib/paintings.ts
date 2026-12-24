import { getEntry } from 'astro:content';
import type { CardPicture } from './decks';
import { paintingPicture } from './pictures';

export interface Colors {
  ground: string;
  ink: string;
}

export interface Painting extends Colors {
  focus: number;
  picture: CardPicture;
}

export const colorStyle = ({ ground, ink }: Colors) => `--ground:${ground};--ink:${ink}`;

export async function painting(id: string): Promise<Painting> {
  const entry = await getEntry('paintings', id);
  if (!entry) throw new Error(`The page "${id}" has no painting. Add one to src/content/paintings.yml.`);
  const { ground, ink, focus } = entry.data;
  return { ground, ink, focus, picture: await paintingPicture(id, entry.data) };
}
