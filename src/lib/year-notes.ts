import type { Journal, JournalEntry } from './journal';

export const YEAR_KEY = 'arbora-year';

export interface NoteEntry extends JournalEntry {
  w: number;
  y: number;
  text: string;
}

export const isNote = (e: JournalEntry): e is NoteEntry =>
  typeof e.w === 'number' && typeof e.y === 'number' && typeof e.text === 'string';

export const notesFor = (journal: Journal, window: number): NoteEntry[] =>
  journal.entries
    .filter(isNote)
    .filter((n) => n.w === window)
    .sort((a, b) => a.y - b.y);
