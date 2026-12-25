import type { DeckPassage, SkyData, SkyPlate } from '../../lib/decks';
import { pickFrom, pickOther } from '../../lib/draw';
import { loadJournal, storeJournal, withEntry, type Journal, type JournalEntry } from '../../lib/journal';
import {
  compass,
  facingFor,
  fullestView,
  keepApart,
  nightOf,
  nightSky,
  onScreen,
  ORDINALS,
  standings,
  type HeavenId,
  type Horizon,
  type NightSky,
} from '../../lib/night-sky';
import { loadPlace, storePlace } from '../../lib/place';
import { signOf } from '../../lib/sky-math';
import { esc } from '../../lib/svg';
import { credit, cropped, find, keepForm, make, niceDate, passageHtml, question, readData, whole } from '../book';
import type { SceneEnv } from '../env';
import { pictureReady } from '../motion';
import { onKeep, setTable } from '../table';
import { moonGlyph, starfield, starGlyph, sunGlyph } from './art';

const KEY = 'arbora-sky';
const WIDTH = 1840;
const TOP = 150;
const GROUND = 0.8;
const GAP = 52;
const STILL_NIGHT_MS = 60000;

interface SkyEntry extends JournalEntry {
  plate: string;
  heavens: string;
  line: string;
  status: 'kept' | 'set';
}

const isSkyEntry = (e: JournalEntry): e is SkyEntry =>
  typeof e.plate === 'string' && typeof e.line === 'string' && (e.status === 'kept' || e.status === 'set');

export function mount(root: HTMLElement, env: SceneEnv): void {
  const data = readData<SkyData>(root);
  const plates = new Map(data.plates.map((p) => [p.id, p]));
  const beyond = data.plates.filter((p) => p.kind === 'beyond');
  const { stage, ask, foot, clearFoot, read } = setTable(root);
  const roam = make(
    '<div class="roam" tabindex="0" role="group" aria-label="The night sky. Slide to look around."></div>',
  );
  stage.prepend(roam);
  const placing = make(
    '<div class="after"><button class="plain" type="button"></button><p class="small" role="status"></p></div>',
  );
  const placeButton = find<HTMLButtonElement>(placing, 'button');
  const placeNote = find(placing, 'p');
  root.append(placing);

  let journal: Journal = loadJournal(env.storage, KEY);
  let own = loadPlace(env.storage);
  let sky: NightSky;
  let soon = false;
  let lastBeyond: string | null = null;

  const invite = () =>
    ask(
      `These lights ${soon ? 'will stand' : 'are'} over ${own ? 'you' : 'California'} ${soon ? 'tonight' : 'now'}. Touch one, or the dark between.`,
    );

  const render = () => {
    const place = own ?? data.place;
    const now = env.now();
    const night = nightOf(now, place);
    soon = night.getTime() - now.getTime() > STILL_NIGHT_MS;
    sky = nightSky(night, place);
    const height = stage.clientHeight;
    const horizon: Horizon = {
      width: WIDTH,
      top: Math.min(TOP, height * 0.3),
      bottom: height * GROUND,
      facing: facingFor(place),
    };
    const sun = { id: 'sun' as const, alt: 0, az: sky.positions.sun.az };
    const lights = [...sky.lights, sun].filter(({ id }) => plates.has(id));
    const spots = keepApart(
      lights.map((light) => onScreen(light, horizon)),
      GAP,
      horizon,
    );
    const vault = make(
      `<div class="vault" style="width:${WIDTH}px">${starfield(sky, horizon, height)}<div class="hills">${cropped(data.ground, [50, 100], { width: `${WIDTH}px`, height: '27svh' })}</div></div>`,
    );
    lights.forEach(({ id, az }, i) => {
      const [x, y] = spots[i]!;
      const glyph = id === 'moon' ? moonGlyph(sky.moon) : id === 'sun' ? sunGlyph() : starGlyph();
      const label = id === 'sun' ? `A glow on the ${compass(az)} horizon` : `A light in the ${compass(az)}`;
      const button = make(
        `<button type="button" class="light light-${id}" style="left:${Math.round(x)}px;top:${Math.round(y)}px" aria-label="${label}">${glyph}</button>`,
      );
      button.addEventListener('click', () => void reveal(plates.get(id)!, x - roam.scrollLeft, y));
      vault.append(button);
    });
    vault.addEventListener('click', (event) => {
      if ((event.target as Element).closest('button')) return;
      const plate = pickOther(beyond, lastBeyond, env.random);
      lastBeyond = plate.id;
      const box = stage.getBoundingClientRect();
      void reveal(plate, event.clientX - box.left, event.clientY - box.top);
    });
    roam.replaceChildren(vault);
    roam.scrollLeft = fullestView(
      spots.map(([x]) => x),
      stage.clientWidth,
      WIDTH,
    );
    placeButton.textContent = own ? 'Return to the California sky' : 'See the sky over where you are';
    invite();
  };

  const reveal = async (plate: SkyPlate, x: number, y: number) => {
    ask('');
    const passage = pickFrom(plate.passages, env.random);
    const from = Math.min(stage.clientWidth, Math.max(0, x));
    const orb = make(
      `<div class="orb" style="--x:${Math.round(from)}px;--y:${Math.round(y)}px"><i>${cropped(plate.picture, plate.focus, { width: '92vw', height: '92vw' })}</i></div>`,
    );
    const image = find<HTMLImageElement>(orb, 'img');
    stage.append(orb);
    await pictureReady(image);
    orb.classList.add('open');
    foot(plate.name, [
      { label: 'Read', run: () => open(plate, passage) },
      {
        label: 'Look up again',
        quiet: true,
        run: () => {
          orb.remove();
          clearFoot();
          invite();
        },
      },
    ]);
  };

  const standing = ({ id, kind, n, name }: SkyPlate): string => {
    if (kind === 'beyond') return '';
    const light = sky.lights.find((l) => l.id === id);
    const where = light ? `In the ${compass(light.az)} tonight` : 'Below the horizon tonight';
    if (kind === 'stars') return `${where}.`;
    return `${where}, in ${signOf(sky.positions[id as HeavenId].lon)}. ${name === 'The Moon' ? `A ${sky.moon.name}, in the` : 'The'} ${ORDINALS[n ?? 0]} heaven.`;
  };

  const lastKept = (id: string): SkyEntry | undefined =>
    journal.entries.filter(isSkyEntry).findLast((e) => e.plate === id && e.status === 'kept' && e.line !== '');

  const heavens = () =>
    `Tonight · ${standings(sky)
      .map((s) => `${plates.get(s.id)?.name ?? s.id} in ${s.sign}${s.phase ? `, ${s.phase}` : ''}, ${s.state}`)
      .join(' · ')}`;

  const open = (plate: SkyPlate, passage: DeckPassage) => {
    const previous = lastKept(plate.id);
    const above = plate.above.replace(/\{sign\}/g, sky.sign).replace(/\{phase\}/g, `a ${sky.moon.name}`);
    const where = standing(plate);
    const dialog = read(
      `${whole(plate.picture)}<div class="text"><h2>${esc(plate.name)}</h2>${where ? `<p class="small">${esc(where)}</p>` : ''}${previous ? `<p class="return"><span class="small">You kept this line under it, ${esc(niceDate(previous.iso))}</span>${esc(previous.line)}</p>` : ''}<p class="big">Set down ${esc(lowerFirst(plate.set))}</p><p class="big">Receive ${esc(lowerFirst(plate.receive))}</p><p>${esc(above)}</p>${passageHtml(passage)}${question(plate.question)}${keepForm('Keep it', 'Let it set')}${credit(plate.picture)}</div>`,
      'Back to the card',
    );
    onKeep(dialog, (line, kept) => {
      const entry: SkyEntry = {
        iso: env.now().toISOString(),
        plate: plate.id,
        heavens: heavens(),
        line,
        status: kept ? 'kept' : 'set',
      };
      journal = withEntry(journal, entry);
      storeJournal(env.storage, KEY, journal);
      if (!kept) return 'Let set. It will not be shown again.';
      return line ? 'Kept on this device. You will meet it when this card opens again.' : 'Kept, without a line.';
    });
  };

  const settle = (note: string) => {
    placeNote.textContent = note;
    render();
  };

  placeButton.addEventListener('click', () => {
    if (own) {
      own = null;
      storePlace(env.storage, null);
      settle('');
      return;
    }
    placeButton.disabled = true;
    placeNote.textContent = 'Asking your browser where you are.';
    env
      .locate()
      .then((found) => {
        storePlace(env.storage, found);
        own = loadPlace(env.storage);
        settle('Your place is rounded, and kept on this device only.');
      })
      .catch(() => {
        placeNote.textContent = 'Your browser did not share a place, so the sky stays over California.';
      })
      .finally(() => {
        placeButton.disabled = false;
      });
  });

  let drawnAt = '';
  new ResizeObserver(() => {
    const size = `${stage.clientWidth} ${stage.clientHeight}`;
    if (size === drawnAt) return;
    drawnAt = size;
    render();
  }).observe(stage);
}

const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);
