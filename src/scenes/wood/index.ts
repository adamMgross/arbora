import type { Circle, DeckPassage, WoodCard, WoodData } from '../../lib/decks';
import { pickFrom } from '../../lib/draw';
import { loadJournal, storeJournal, updateEntry, withEntry, type Journal } from '../../lib/journal';
import { esc } from '../../lib/svg';
import { CIRCLES, dealHand, inPlace, lastKept, POSITION_LABEL, type WoodEntry } from '../../lib/wood-spread';
import { credit, cropped, find, keepForm, make, niceDate, passageHtml, question, readData, whole } from '../book';
import type { SceneEnv } from '../env';
import { pictureReady, wait } from '../motion';
import { onKeep, setTable, type Action } from '../table';

const KEY = 'arbora-wood';
const FAN_DEGREES = 5.2;
const LIFT = 46;
const NEXT_LABEL = ['Draw another', 'Draw a third', 'See all three'];

interface Drawn {
  circle: Circle;
  card: WoodCard;
  passage: DeckPassage;
}

export function mount(root: HTMLElement, env: SceneEnv): void {
  const data = readData<WoodData>(root);
  let forTable = false;
  const { stage, ask, foot, clearFoot, read } = setTable(root);
  stage.prepend(
    make(`<div class="ground">${cropped(data.ground, [22, 50], { width: '100vw', height: '100svh' })}</div>`),
  );
  const row = make('<div class="row" role="group" aria-label="Your cards"></div>');
  stage.append(row);
  const past = make('<div class="after"></div>');
  root.append(past);

  let journal: Journal = loadJournal(env.storage, KEY);
  const save = (next: Journal) => {
    journal = next;
    storeJournal(env.storage, KEY, journal);
  };
  let spread: Drawn[] = [];

  const showRow = (all: boolean) => {
    row.classList.toggle('all', all);
    row.replaceChildren(
      ...(all ? inPlace(spread) : spread).map((drawn) => {
        const { card, circle } = drawn;
        const button = make(
          `<button type="button"><i>${cropped(card.picture, card.focus, { width: '30vw', height: '50vw' })}</i><span>${POSITION_LABEL[circle]}</span><b>${esc(card.name)}</b></button>`,
        );
        button.addEventListener('click', () => void look(drawn));
        return button;
      }),
    );
    if (!all && spread.length) {
      const gather = make('<button class="gather" type="button">Gather the cards</button>');
      gather.addEventListener('click', begin);
      row.append(gather);
    }
  };

  const showPast = () => {
    const last = lastKept(journal.entries);
    past.replaceChildren();
    if (!last || forTable) return;
    const { entry, index } = last;
    const outcome = entry.outcome
      ? `<p>What came of it: ${esc(entry.outcome)}</p>`
      : `<form class="keep"><label>What came of it?<input name="outcome" autocomplete="off"></label><div class="acts"><button>Add</button></div></form>`;
    const box = make<HTMLDetailsElement>(
      `<details><summary>The last line you kept</summary><p class="small">${esc(niceDate(entry.iso))}, ${esc(Object.values(entry.cards).join(', '))}</p><p class="big">${esc(entry.line)}</p>${outcome}</details>`,
    );
    box.querySelector('form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = find<HTMLInputElement>(box, 'input').value.trim();
      if (!value) return;
      save(updateEntry(journal, index, { outcome: value }));
      showPast();
      find<HTMLDetailsElement>(past, 'details').open = true;
    });
    past.append(box);
  };

  const fan = () => {
    clearFoot();
    row.hidden = false;
    showRow(false);
    ask(
      forTable
        ? 'Choose a card for the table.'
        : spread.length
          ? 'Choose one to lay beside it.'
          : 'Hold your question, and choose a card.',
    );
    const hand = dealHand(
      forTable ? data.cards.filter((c) => c.circle === 'Passage') : data.cards,
      spread.map((d) => d.circle),
      env.random,
    );
    const middle = (hand.length - 1) / 2;
    const place = (i: number, up: boolean) =>
      `rotate(${(i - middle) * FAN_DEGREES}deg) translateY(${up ? -LIFT : 0}px)`;
    const holder = make(`<div class="fan" role="group" aria-label="${hand.length} cards, face down"></div>`);
    const backs = hand.map((_, i) => {
      const back = make<HTMLButtonElement>(
        `<button type="button" class="back" style="transform:${place(i, false)}" aria-label="Card ${i + 1} of ${hand.length}"></button>`,
      );
      back.addEventListener('click', (event) => {
        if (event.detail === 0) void take(i);
      });
      return back;
    });
    holder.append(...backs);

    let lifted = -1;
    let centers: number[] | null = null;
    let taken = false;
    const lift = (i: number) => {
      if (i === lifted) return;
      backs[lifted]?.classList.remove('up');
      if (lifted >= 0) backs[lifted]!.style.transform = place(lifted, false);
      lifted = i;
      backs[i]?.classList.add('up');
      if (i >= 0) backs[i]!.style.transform = place(i, true);
    };
    const nearest = (x: number) =>
      centers!.reduce((best, c, i) => (Math.abs(c - x) < Math.abs(centers![best]! - x) ? i : best), 0);
    const take = async (i: number) => {
      if (taken) return;
      taken = true;
      lift(i);
      await wait(180);
      holder.classList.add('gone');
      void rise(hand[i]!);
      await wait(450);
      holder.remove();
    };
    holder.addEventListener('pointerdown', (event) => {
      centers = backs.map((b) => {
        const { left, width } = b.getBoundingClientRect();
        return left + width / 2;
      });
      holder.setPointerCapture(event.pointerId);
      lift(nearest(event.clientX));
    });
    holder.addEventListener('pointermove', (event) => {
      if (centers) lift(nearest(event.clientX));
    });
    holder.addEventListener('pointerup', (event) => {
      if (!centers) return;
      const i = nearest(event.clientX);
      centers = null;
      void take(i);
    });
    holder.addEventListener('pointercancel', () => {
      centers = null;
      if (!taken) lift(-1);
    });
    stage.append(holder);
  };

  const rise = async (card: WoodCard) => {
    ask('');
    row.hidden = true;
    const one = make(
      `<div class="one"><button class="card back" type="button" aria-label="Turn the card over"></button><p class="hint">Touch it to turn it over</p></div>`,
    );
    const button = find<HTMLButtonElement>(one, 'button');
    const face = make<HTMLImageElement>(cropped(card.picture, card.focus, { width: '100vw', height: '100svh' }));
    stage.append(one);
    button.focus({ preventScroll: true });
    button.addEventListener(
      'click',
      async () => {
        find(one, '.hint').remove();
        await pictureReady(face);
        button.classList.add('away');
        await wait(320);
        button.classList.remove('back', 'away');
        button.classList.add('face');
        button.append(face);
        button.setAttribute('aria-label', card.name);
        await wait(1000);
        const drawn = { circle: card.circle, card, passage: pickFrom(card.passages, env.random) };
        spread.push(drawn);
        await look(drawn, true);
        one.remove();
      },
      { once: true },
    );
  };

  const look = async (drawn: Drawn, fresh = false) => {
    const { card } = drawn;
    row.hidden = true;
    ask('');
    stage.querySelector('.fan')?.remove();
    const full = make(
      `<div class="full">${cropped(card.picture, card.focus, { width: '100vw', height: '100svh' })}</div>`,
    );
    stage.append(full);
    const leave = (then: () => void) => () => {
      full.remove();
      then();
    };
    const next: Action[] = fresh
      ? [
          ...(forTable
            ? []
            : [{ label: NEXT_LABEL[spread.length - 1]!, quiet: true, run: leave(spread.length < 3 ? fan : all) }]),
          {
            label: 'Put it back',
            quiet: true,
            run: leave(() => {
              spread.pop();
              fan();
            }),
          },
        ]
      : [{ label: 'Back to the cards', quiet: true, run: leave(spread.length < CIRCLES.length ? fan : all) }];
    foot(card.name, [{ label: 'Read', run: () => open(drawn) }, ...next]);
    await wait(900);
  };

  const all = () => {
    row.hidden = false;
    showRow(true);
    foot('', [{ label: 'Gather the cards', run: begin }]);
  };

  const open = ({ card, passage }: Drawn) => {
    const asks = forTable ? card.table : card.question;
    const dialog = read(
      `${whole(card.picture)}<div class="text"><h2>${esc(card.name)}</h2><p class="small">${esc(card.from)}</p><p>${esc(card.story)}</p>${passageHtml(passage)}${asks ? question(asks) : ''}${forTable ? '<p class="small">Pass the phone, or read it aloud. Nothing is saved from a card for the table.</p>' : keepForm('Keep it', 'Leave it on a branch')}${credit(card.picture)}</div>`,
      'Back to the card',
    );
    if (forTable) return;
    onKeep(dialog, (line, kept) => {
      const entry: WoodEntry = {
        iso: env.now().toISOString(),
        cards: Object.fromEntries(spread.map((d) => [d.circle, d.card.name])),
        line,
        status: kept ? 'kept' : 'branch',
        outcome: '',
      };
      save(withEntry(journal, entry));
      showPast();
      if (!kept) return 'Left on a branch. It will not be shown again.';
      return line ? 'Kept on this device.' : 'Kept, without a line.';
    });
  };

  const begin = () => {
    spread = [];
    stage.querySelectorAll('.fan, .one, .full').forEach((el) => el.remove());
    fan();
  };

  const sitDown = () => {
    forTable = location.hash === '#table';
    showPast();
    begin();
  };

  stage.style.setProperty('--back', `url("${data.back.src}")`);
  addEventListener('hashchange', () => {
    sitDown();
    stage.scrollIntoView();
  });
  sitDown();
}
