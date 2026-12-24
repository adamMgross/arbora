import { hourOf } from '../lib/hour';
import { loadPlace, placeFromClock } from '../lib/place';
import type { WindowData } from '../lib/today-view';
import { byId } from './dom';
import { createWindowStage } from './stage';

export function initHome(): void {
  const page = document.getElementById('home');
  if (!page) return;
  const { terms, windows } = JSON.parse(byId('home-data').textContent ?? '') as WindowData;
  const now = new Date();
  const { window } = hourOf(now, loadPlace(localStorage) ?? placeFromClock(now), terms);
  const shown = windows[window]!;
  byId('home-today').textContent = shown.name;
  createWindowStage(page)(shown);
}
