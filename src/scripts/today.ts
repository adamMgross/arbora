import type { CardPicture } from '../lib/decks';
import { dayOfYear, pickIndex } from '../lib/daily';
import { greetingSeason, hourOf } from '../lib/hour';
import { loadJournal, storeJournal, withEntry } from '../lib/journal';
import { loadPlace, placeFromClock } from '../lib/place';
import { isSaved, loadSaved, removeAt, storeSaved, toggleSaved, type SavedReading } from '../lib/saved-readings';
import { dayView, windowFromHash, type TodayData, type Voice } from '../lib/today-view';
import { YEAR_KEY, notesFor } from '../lib/year-notes';
import { byId } from './dom';
import { createStage } from './stage';

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text: string) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function showVoice(prefix: string, voice: Voice) {
  byId(`${prefix}-words`).textContent = voice.text;
  byId(`${prefix}-source`).innerHTML = voice.sourceHtml;
  const link = byId<HTMLAnchorElement>(`${prefix}-link`);
  link.hidden = !voice.href;
  if (voice.href) link.href = voice.href;
  link.textContent = voice.label ? `More from ${voice.label}` : '';
}

function showPicture(image: HTMLImageElement, picture: CardPicture, sizes: string) {
  image.sizes = sizes;
  image.srcset = picture.srcset;
  image.src = picture.src;
  image.width = picture.width;
  image.height = picture.height;
  image.alt = picture.alt;
  const credit = byId<HTMLAnchorElement>('day-credit');
  credit.href = picture.source;
  credit.textContent = `${picture.title}, ${picture.artist}, ${picture.year}`;
}

function initSaved(current: () => SavedReading) {
  const button = byId('day-save');
  const section = byId('day-saved');
  const list = byId('day-saved-list');
  const refresh = () => {
    const saved = loadSaved(localStorage);
    const kept = isSaved(saved, current());
    button.textContent = kept ? 'Saved' : 'Save';
    button.setAttribute('aria-pressed', String(kept));
    section.hidden = saved.length === 0;
    list.replaceChildren(
      ...saved.map((reading, i) => {
        const item = document.createElement('li');
        const remove = element('button', 'day-button', 'Remove');
        remove.type = 'button';
        remove.addEventListener('click', () => {
          storeSaved(localStorage, removeAt(loadSaved(localStorage), i));
          refresh();
        });
        item.append(element('p', 'saved-words', reading.text), element('p', 'day-source', reading.source), remove);
        return item;
      }),
    );
  };
  button.addEventListener('click', () => {
    storeSaved(localStorage, toggleSaved(loadSaved(localStorage), current()));
    refresh();
  });
  return refresh;
}

function showNotes(shown: number, now: Date, present: number) {
  const year = now.getFullYear();
  const notes = notesFor(loadJournal(localStorage, YEAR_KEY), shown);
  byId('day-notes').replaceChildren(
    ...notes.map(({ y, text }) => {
      const line = document.createElement('p');
      line.append(element('span', 'note-year', String(y)), document.createTextNode(text));
      return line;
    }),
  );
  byId('day-write').hidden = shown !== present || notes.some((n) => n.y === year);
}

export function initToday(): void {
  const page = document.getElementById('day');
  if (!page) return;

  const data = JSON.parse(byId('day-data').textContent ?? '') as TodayData;
  const image = byId<HTMLImageElement>('day-picture');
  const stage = createStage(page, byId('day-stage'), image);
  const now = new Date();
  const hour = hourOf(now, loadPlace(localStorage) ?? placeFromClock(now), data.terms);
  const day = dayOfYear(now);
  const shownWindow = () => windowFromHash(location.hash) ?? hour.window;
  const view = () => dayView(data, shownWindow(), day);

  const refreshSaved = initSaved(() => view().text);

  const pool = { dawn: data.morning, morning: data.morning, afternoon: null, dusk: data.evening, night: data.evening }[
    hour.part
  ];
  byId('day-hour').hidden = !pool;
  if (pool) {
    byId('day-hour-name').textContent = pool === data.morning ? 'This morning' : 'This evening';
    byId('day-hour-words').textContent = pool[pickIndex(day, pool.length)]!;
  }

  const show = () => {
    const window = shownWindow();
    const { name, picture, portion, text } = view();
    const greeting = data.greetings[greetingSeason(window)];
    for (const id of ['day-name', 'day-title-name']) byId(id).textContent = name;
    for (const id of ['day-line', 'day-title-line'])
      byId(id).textContent = hour.fullMoon && window === hour.window ? `${greeting}\nThe moon is full.` : greeting;
    const colors = document.body.style;
    if (portion) {
      colors.setProperty('--ground', portion.ground);
      colors.setProperty('--ink', portion.ink);
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = portion.ground;
    } else {
      colors.removeProperty('--ground');
      colors.removeProperty('--ink');
    }
    showPicture(
      image,
      picture,
      portion ? `(max-width: 700px) ${Math.round((picture.width / picture.height) * 100)}vh, 700px` : '100vw',
    );
    stage.show(portion && { ratio: picture.width / picture.height, focus: portion.focus });
    showVoice('text', text);
    byId('day-answer').hidden = !portion;
    if (portion) {
      byId('answer-voice').textContent = `An answer from ${portion.answer.voice?.replace(/^The /, 'the ')}`;
      showVoice('answer', portion.answer);
    }
    showNotes(window, now, hour.window);
    refreshSaved();
    page.classList.add('is-ready');
  };

  byId('day-write').addEventListener('submit', (event) => {
    event.preventDefault();
    const field = byId<HTMLTextAreaElement>('day-note');
    const text = field.value.trim();
    if (!text) return;
    const entry = { iso: new Date().toISOString(), w: hour.window, y: now.getFullYear(), text };
    storeJournal(localStorage, YEAR_KEY, withEntry(loadJournal(localStorage, YEAR_KEY), entry));
    field.value = '';
    showNotes(shownWindow(), now, hour.window);
  });

  const send = byId<HTMLButtonElement>('day-send');
  send.addEventListener('click', () => {
    const url = new URL(`#window-${shownWindow() + 1}`, location.href).href;
    if (navigator.share) {
      void navigator.share({ title: view().name, url }).catch(() => undefined);
      return;
    }
    void navigator.clipboard.writeText(url).then(() => {
      send.textContent = 'Link copied';
      setTimeout(() => (send.textContent = 'Send to a friend'), 1500);
    });
  });

  window.addEventListener('hashchange', () => {
    show();
    window.scrollTo(0, 0);
  });
  show();
}
