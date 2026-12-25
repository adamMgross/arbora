import type { Circle } from './decks';
import { shuffled } from './draw';
import type { JournalEntry } from './journal';

export const CIRCLES: Circle[] = ['Elder', 'Spirit', 'Passage'];

export const POSITION_LABEL: Record<Circle, string> = {
  Elder: 'Where you stand',
  Spirit: 'What meets you',
  Passage: 'What is happening',
};

export const HAND = 13;

export function dealHand<T extends { circle: Circle }>(cards: T[], drawn: Circle[], random: () => number): T[] {
  return shuffled(
    cards.filter((c) => !drawn.includes(c.circle)),
    random,
  ).slice(0, HAND);
}

export const inPlace = <T extends { circle: Circle }>(spread: T[]): T[] =>
  [...spread].sort((a, b) => CIRCLES.indexOf(a.circle) - CIRCLES.indexOf(b.circle));

export interface WoodEntry extends JournalEntry {
  cards: Partial<Record<Circle, string>>;
  line: string;
  status: 'kept' | 'branch';
  outcome: string;
}

export const isWoodEntry = (entry: JournalEntry): entry is WoodEntry =>
  typeof entry.cards === 'object' &&
  entry.cards !== null &&
  typeof entry.line === 'string' &&
  (entry.status === 'kept' || entry.status === 'branch');

export function lastKept(entries: JournalEntry[]): { index: number; entry: WoodEntry } | null {
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i]!;
    if (isWoodEntry(entry) && entry.status === 'kept' && entry.line) return { index: i, entry };
  }
  return null;
}
