import type { YearData } from '../../lib/decks';
import { pickFrom, shuffled } from '../../lib/draw';
import { loadJournal, storeJournal, withEntry, type Journal } from '../../lib/journal';
import { esc } from '../../lib/svg';
import { YEAR_KEY, notesFor } from '../../lib/year-notes';
import { formatRange, otherWindows, seasonOf, windowFor, windowRange } from '../../lib/year-windows';
import { credit, cropped, find, make, passageHtml, question, readData, whole } from '../book';
import type { SceneEnv } from '../env';
import { pictureReady, reducedMotion, wait } from '../motion';
import { setTable } from '../table';

const RUN_LENGTH = 16;
const RUN_MS = 130;
const CALM_RUN_MS = 1200;
const SLOWING_MS = [190, 270, 380];

export function mount(root: HTMLElement, env: SceneEnv): void {
  const data = readData<YearData>(root);
  const { stage, foot, clearFoot, read } = setTable(root);
  const now = env.now();
  const year = now.getFullYear();
  const today = windowFor(now, data.terms);
  const others = otherWindows(today);
  const world = {
    name: data.windows[today]!,
    season: seasonOf(today, data.seasons),
    picture: data.prints[today]!.picture,
  };
  const worldPassage = pickFrom(world.season.passages, env.random);

  let journal: Journal = loadJournal(env.storage, YEAR_KEY);
  let running = 0;

  const leaf = (index: number, part: 'world' | 'yours') => {
    const { picture, focus } = data.prints[index]!;
    const height = part === 'world' ? '100svh' : '50svh';
    return make(`<div class="leaf ${part}">${cropped(picture, [focus, 50], { width: '100vw', height })}</div>`);
  };
  const dates = (index: number) => {
    const range = formatRange(windowRange(index, year, data.terms));
    return range.charAt(0).toUpperCase() + range.slice(1);
  };

  const lines = () => {
    const notes = notesFor(journal, today);
    const mine = notes.filter((n) => n.y === year);
    const line = (y: number, text: string) => `<li><small>${y}</small>${esc(text)}</li>`;
    const earlier = notes.filter((n) => n.y !== year).map((n) => line(n.y, n.text));
    const written = mine.map((n) => line(n.y, n.text)).join('');
    const form = `<li><form class="keep"><label><small>${year}</small>What did you see outside today?<textarea name="line" rows="2"></textarea></label><div class="acts"><button>Write it here</button></div></form></li>`;
    return `<h3>Your lines from this week</h3>${earlier.length ? '' : '<p class="small">What you write here comes back when the year brings this week round again.</p>'}<ul class="lines">${earlier.join('')}${written || form}</ul>`;
  };

  const turnOver = () => {
    const dialog = read(
      `<div class="text"><h2>${esc(world.name)}</h2><p class="small">${esc(dates(today))}. Japan's old calendar calls it “${esc(data.ko[today]!)}.”</p>${passageHtml(worldPassage)}<div class="notes">${lines()}</div>${credit(world.picture)}</div>`,
      'Turn it back',
    );
    dialog.classList.add('verso');
    const notes = find(dialog, '.notes');
    notes.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = find<HTMLTextAreaElement>(notes, 'textarea').value.trim();
      if (!text) return;
      journal = withEntry(journal, { iso: env.now().toISOString(), w: today, y: year, text });
      storeJournal(env.storage, YEAR_KEY, journal);
      notes.innerHTML = lines();
    });
  };

  const begin = () => {
    stage.classList.remove('pair');
    stage.querySelectorAll('.leaf, .name').forEach((el) => el.remove());
    stage.append(leaf(today, 'world'));
    foot(world.name, [
      { label: 'Turn it over', run: turnOver },
      { label: 'Draw its companion', quiet: true, run },
    ]);
  };

  const run = () => {
    clearInterval(running);
    clearFoot();
    stage.querySelectorAll('.yours, .name').forEach((el) => el.remove());
    stage.classList.add('pair');
    const passing = shuffled(others, env.random)
      .slice(0, RUN_LENGTH)
      .map((index) => ({ index, image: find<HTMLImageElement>(leaf(index, 'yours'), 'img') }));
    const yours = make('<div class="leaf yours"></div>');
    const stop = make('<button class="stop" type="button"><span>Touch to stop the year</span></button>');
    yours.append(passing[0]!.image, stop);
    stage.append(make(`<p class="name">${esc(world.name)}</p>`), yours);
    let at = 0;
    const step = () => {
      for (let tries = 0; tries < passing.length; tries++) {
        at = (at + 1) % passing.length;
        if (passing[at]!.image.complete) break;
      }
      yours.firstElementChild!.replaceWith(passing[at]!.image);
    };
    for (const { image } of passing) image.loading = 'eager';
    running = window.setInterval(step, reducedMotion() ? CALM_RUN_MS : RUN_MS);
    stop.addEventListener('click', async () => {
      clearInterval(running);
      stop.remove();
      if (!reducedMotion())
        for (const pause of SLOWING_MS) {
          step();
          await wait(pause);
        }
      const { index, image } = passing[at]!;
      await pictureReady(image);
      yours.append(make(`<p class="name">${esc(data.windows[index]!)}</p>`));
      const passage = pickFrom(seasonOf(index, data.seasons).passages, env.random);
      foot('', [
        { label: 'Read', run: () => open(index, passage) },
        { label: 'Draw again', quiet: true, run },
        { label: 'Put it back', quiet: true, run: begin },
      ]);
    });
    stop.focus({ preventScroll: true });
  };

  const open = (index: number, passage: (typeof world.season.passages)[number]) => {
    const { picture } = data.prints[index]!;
    const name = data.windows[index]!;
    const season = seasonOf(index, data.seasons).name.toLowerCase();
    read(
      `${whole(picture)}<div class="text"><h2>${esc(name)}</h2><p class="small">${esc(dates(index))}</p><p>The world is in ${esc(world.season.name.toLowerCase())}: ${esc(world.name.toLowerCase())}. You drew a week in ${esc(season)}. Hold the two together for a moment before deciding what they mean.</p>${passageHtml(passage)}${question('What in you belongs to the week you drew, while the world moves through this one?')}${credit(picture)}</div>`,
      'Back to the pair',
    );
  };

  begin();
}
