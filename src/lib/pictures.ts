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

const MASTERS = import.meta.glob<{ default: ImageMetadata }>('../assets/decks/{wood,sky}/*.jpg', { eager: true });

const TABLES = import.meta.glob<{ default: ImageMetadata }>('../assets/decks/tables/*.jpg', { eager: true });

const PAINTINGS = import.meta.glob<{ default: ImageMetadata }>('../assets/paintings/*.jpg', { eager: true });

const STAGES = import.meta.glob<{ default: ImageMetadata }>('../assets/stage/*.jpg', { eager: true });

export const windowPictureId = (index: number): string => `p${String(index + 1).padStart(2, '0')}`;

async function sized(master: ImageMetadata, record: PictureRecord, widths: number[], quality?: number) {
  const image = await getImage({
    src: master,
    width: Math.min(master.width, Math.max(...widths)),
    widths,
    format: 'webp',
    quality,
  });
  const { title, artist, year, source, alt } = record;
  const picture: CardPicture = {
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
  return picture;
}

const STAGE_QUALITY = 50;
const STAGE_WIDTH = 2200;

const cardWidths = ({ width }: ImageMetadata) => [...[480, 900, 1500].filter((w) => w < width), width];

export async function cardPicture(
  deck: Exclude<DeckName, 'year'>,
  id: string,
  record: PictureRecord,
): Promise<CardPicture> {
  const master = MASTERS[`../assets/decks/${deck}/${id}.jpg`]?.default;
  if (!master) throw new Error(`No picture for ${deck} card "${id}". Run npm run art:fetch ${deck}.`);
  return sized(master, record, cardWidths(master), STAGE_QUALITY);
}

export async function tablePicture(id: string, record: PictureRecord): Promise<CardPicture> {
  const master = TABLES[`../assets/decks/tables/${id}.jpg`]?.default;
  if (!master) throw new Error(`No picture for the deck table "${id}".`);
  return sized(master, record, cardWidths(master), STAGE_QUALITY);
}

const stageWidths = ({ width }: ImageMetadata) => {
  const full = Math.min(width, STAGE_WIDTH);
  return [...[800, 1400].filter((w) => w < full), full];
};

export async function paintingPicture(id: string, record: PictureRecord): Promise<CardPicture> {
  const master = PAINTINGS[`../assets/paintings/${id}.jpg`]?.default;
  if (!master) throw new Error(`No picture for the painting "${id}". Run npm run art:fetch paintings.`);
  return sized(master, record, stageWidths(master), STAGE_QUALITY);
}

export async function stagePicture(index: number, record: PictureRecord): Promise<CardPicture> {
  const id = windowPictureId(index);
  const master = STAGES[`../assets/stage/${id}.jpg`]?.default;
  if (!master) throw new Error(`No picture for window ${index + 1}. Run npm run art:fetch stage.`);
  return sized(master, record, stageWidths(master), STAGE_QUALITY);
}
