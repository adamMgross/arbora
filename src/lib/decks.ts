export interface DeckPassage {
  html: string;
  attributionHtml: string;
}

export interface CardPicture {
  src: string;
  srcset: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  artist: string;
  year: string;
  source: string;
}

export type Focus = [x: number, y: number];

export type Circle = 'Elder' | 'Spirit' | 'Passage';

export interface WoodCard {
  circle: Circle;
  name: string;
  from: string;
  picture: CardPicture;
  focus: Focus;
  principle: string;
  story: string;
  passages: DeckPassage[];
  question?: string;
  table?: string;
}

export interface WoodData {
  cards: WoodCard[];
  ground: CardPicture;
  back: CardPicture;
}

export type PlateKind = 'heaven' | 'stars' | 'beyond';

export interface SkyPlate {
  id: string;
  kind: PlateKind;
  n?: number;
  name: string;
  alt: string;
  picture: CardPicture;
  focus: Focus;
  above: string;
  set: string;
  receive: string;
  passages: DeckPassage[];
  question: string;
}

export interface SkyData {
  plates: SkyPlate[];
  ground: CardPicture;
  place: { lat: number; lon: number };
}

export interface YearSeasonData {
  key: string;
  name: string;
  from: number;
  to: number;
  passages: DeckPassage[];
}

export interface YearPrint {
  picture: CardPicture;
  focus: number;
}

export interface YearData {
  terms: Array<{ name: string; month: number; day: number }>;
  windows: string[];
  ko: string[];
  prints: YearPrint[];
  seasons: YearSeasonData[];
}

const DECKS = ['wood', 'sky', 'year'] as const;
export type DeckName = (typeof DECKS)[number];
export const isDeck = (id: string): id is DeckName => (DECKS as readonly string[]).includes(id);
