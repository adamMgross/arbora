import { esc } from '../lib/svg';
import { find, make } from './book';

export interface Action {
  label: string;
  quiet?: boolean;
  run: () => void;
}

export interface Table {
  stage: HTMLElement;
  ask: (text: string) => void;
  foot: (title: string, actions: Action[]) => void;
  clearFoot: () => void;
  read: (html: string, back: string) => HTMLDialogElement;
}

const buttons = (actions: Action[]): HTMLElement => {
  const row = make('<div class="acts"></div>');
  for (const { label, quiet, run } of actions) {
    const button = make<HTMLButtonElement>(
      `<button type="button"${quiet ? ' class="quiet"' : ''}>${esc(label)}</button>`,
    );
    button.addEventListener('click', run);
    row.append(button);
  }
  return row;
};

export function setTable(root: HTMLElement): Table {
  const stage = make('<div class="stage"><p class="ask" role="status"></p></div>');
  root.append(stage);
  const asking = find(stage, '.ask');
  const clearFoot = () => stage.querySelector('.foot')?.remove();

  return {
    stage,
    clearFoot,
    ask: (text) => {
      asking.textContent = text;
    },
    foot: (title, actions) => {
      clearFoot();
      const foot = make(`<div class="foot${title ? '' : ' bare'}">${title ? `<h2>${esc(title)}</h2>` : ''}</div>`);
      foot.append(buttons(actions));
      stage.append(foot);
    },
    read: (html, back) => {
      const dialog = make<HTMLDialogElement>(
        `<dialog class="words"><button class="close" type="button" aria-label="Close">×</button>${html}</dialog>`,
      );
      const close = () => dialog.close();
      const end = buttons([{ label: back, quiet: true, run: close }]);
      find(dialog, '.text').append(end);
      find(dialog, '.close').addEventListener('click', close);
      dialog.addEventListener('close', () => dialog.remove());
      root.append(dialog);
      dialog.showModal();
      dialog.scrollTop = 0;
      return dialog;
    },
  };
}

export function onKeep(dialog: HTMLDialogElement, finish: (line: string, kept: boolean) => string): void {
  const form = find<HTMLFormElement>(dialog, 'form.keep');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const line = find<HTMLTextAreaElement>(form, 'textarea').value.trim();
    const kept = (event.submitter as HTMLButtonElement | null)?.value !== 'release';
    form.replaceWith(make(`<p class="kept" role="status">${esc(finish(line, kept))}</p>`));
  });
}
