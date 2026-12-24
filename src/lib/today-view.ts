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
  text: Voice;
  answer: Voice;
}

export interface WindowView {
  name: string;
  picture: CardPicture;
  ground: string;
  ink: string;
  focus: number;
}

export interface WindowData {
  terms: SolarTerm[];
  windows: WindowView[];
}

export interface TodayData extends WindowData {
  greetings: Record<Season, string>;
  portions: Portion[];
  readings: Voice[];
  morning: string[];
  evening: string[];
}

export interface DayView {
  shown: WindowView;
  portion: Portion | null;
  text: Voice;
}

export const windowFromHash = (hash: string): number | null => {
  const n = Number(/^#window-(\d{1,2})$/.exec(hash)?.[1]);
  return n >= 1 && n <= 72 ? n - 1 : null;
};

export function dayView(data: TodayData, window: number, day: number): DayView {
  const portion = data.portions.find((p) => p.window === window) ?? null;
  return {
    shown: data.windows[window]!,
    portion,
    text: portion?.text ?? data.readings[day % data.readings.length]!,
  };
}
