import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { CardPicture, DeckName } from './decks';

export interface PictureRecord {
  title: string;
  artist: string;
  year: string;
  source: string;
  alt: string;
}

const MASTERS = import.meta.glob<{ default: ImageMetadata }>('../assets/decks/*/*.jpg', { eager: true });

export const windowPictureId = (index: number): string => `p${String(index + 1).padStart(2, '0')}`;

async function sized(master: ImageMetadata, record: PictureRecord, widths: number[]): Promise<CardPicture> {
  const image = await getImage({ src: master, widths, format: 'webp' });
  const { title, artist, year, source, alt } = record;
  return {
    src: image.src,
    srcset: image.srcSet.attribute,
    width: master.width,
    height: master.height,
    alt,
    title,
    artist,
    year,
    source,
  };
}

export async function cardPicture(deck: DeckName, id: string, record: PictureRecord): Promise<CardPicture> {
  const master = MASTERS[`../assets/decks/${deck}/${id}.jpg`]?.default;
  if (!master) throw new Error(`No picture for ${deck} card "${id}". Run npm run art:fetch ${deck}.`);
  return sized(master, record, [480, 800, 1200]);
}
