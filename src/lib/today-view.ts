import type { CardPicture } from './decks';
import type { Season } from './hour';
import type { SolarTerm } from './year-windows';

export interface Voice {
  text: string;
  source: string;
  sourceHtml: string;
  voice?: string;
  href?: string;
  label?: string;
}

export interface Portion {
  window: number;
  ground: string;
  ink: string;
  focus: number;
  picture: CardPicture;
  text: Voice;
  answer: Voice;
}

export interface TodayData {
  terms: SolarTerm[];
  greetings: Record<Season, string>;
  windows: Array<{ name: string; picture: CardPicture }>;
  portions: Portion[];
  readings: Voice[];
  morning: string[];
  evening: string[];
}

export interface DayView {
  name: string;
  picture: CardPicture;
  portion: Portion | null;
  text: Voice;
}

export const windowFromHash = (hash: string): number | null => {
  const n = Number(/^#window-(\d{1,2})$/.exec(hash)?.[1]);
  return n >= 1 && n <= 72 ? n - 1 : null;
};

export function dayView(data: TodayData, window: number, day: number): DayView {
  const { name, picture } = data.windows[window]!;
  const portion = data.portions.find((p) => p.window === window) ?? null;
  return {
    name,
    portion,
    picture: portion?.picture ?? picture,
    text: portion?.text ?? data.readings[day % data.readings.length]!,
  };
}
