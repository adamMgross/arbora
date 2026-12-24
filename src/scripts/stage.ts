import { reducedMotion } from '../scenes/motion';
import { stagePose, stageSpace, type StageBox } from '../lib/stage';
import type { WindowView } from '../lib/today-view';
import { onScroll } from './scroll';

const PHONE = '(max-width: 700px)';

export function createStage(page: HTMLElement) {
  const frame = page.querySelector<HTMLElement>('.opening-stage')!;
  const image = frame.querySelector('img')!;
  let box: StageBox | null = null;
  let styled = false;

  const place = (scrollY: number) => {
    if (!box) return;
    const { scale, x, y, veil } = stagePose(scrollY, box);
    image.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    page.style.setProperty('--veil', String(veil));
  };

  const measure = () => {
    styled = getComputedStyle(frame).position === 'fixed';
    if (reducedMotion() || !matchMedia(PHONE).matches) {
      box = null;
      image.removeAttribute('style');
      page.style.removeProperty('--space');
      return;
    }
    const [ratio, focus] = ['--ratio', '--focus'].map((name) => Number(page.style.getPropertyValue(name))) as [
      number,
      number,
    ];
    box = { width: frame.clientWidth, height: frame.clientHeight, ratio, focus };
    image.style.width = `${box.height * box.ratio}px`;
    image.style.height = `${box.height}px`;
    page.style.setProperty('--space', `${stageSpace(box)}px`);
    place(window.scrollY);
  };

  onScroll(place);
  // WebKit can run this before the stylesheet applies, and a phone's toolbar changes the height while reading.
  new ResizeObserver(() => {
    if (!styled || frame.clientWidth !== box?.width) measure();
  }).observe(frame);
  return { measure };
}

export function createWindowStage(page: HTMLElement) {
  const image = page.querySelector<HTMLImageElement>('.opening-stage img')!;
  const credit = page.querySelector<HTMLAnchorElement>('.credit a')!;
  const { measure } = createStage(page);

  return ({ picture, ground, ink, focus }: WindowView) => {
    document.body.style.setProperty('--ground', ground);
    document.body.style.setProperty('--ink', ink);
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = ground;
    const ratio = picture.width / picture.height;
    page.style.setProperty('--ratio', String(ratio));
    page.style.setProperty('--focus', String(focus));
    image.sizes = `(max-width: 700px) max(100vw, ${Math.round(ratio * 100)}vh), 700px`;
    image.srcset = picture.srcset;
    image.src = picture.src;
    image.width = picture.width;
    image.height = picture.height;
    image.alt = picture.alt;
    credit.href = picture.source;
    credit.textContent = `${picture.title}, ${picture.artist}, ${picture.year}`;
    measure();
    page.classList.remove('is-waiting');
  };
}

export function initOpening(): void {
  const page = document.querySelector<HTMLElement>('[data-opening]');
  if (page) createStage(page).measure();
}
