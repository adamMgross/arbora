import type { Portion } from '../lib/today-view';
import { reducedMotion } from '../scenes/motion';
import { stagePose, stageSpace, type StageBox } from '../lib/stage';
import { onScroll } from './scroll';

const PHONE = '(max-width: 700px)';

export function createStage(page: HTMLElement, frame: HTMLElement, image: HTMLImageElement) {
  let portion: Portion | null = null;
  let box: StageBox | null = null;

  const place = (scrollY: number) => {
    if (!box) return;
    const { scale, x, y, veil } = stagePose(scrollY, box);
    image.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    page.style.setProperty('--veil', String(veil));
  };

  const measure = () => {
    const inside = portion !== null && !reducedMotion() && matchMedia(PHONE).matches;
    page.classList.toggle('is-inside', inside);
    if (!inside || !portion) {
      box = null;
      image.removeAttribute('style');
      page.style.removeProperty('--space');
      return;
    }
    const { width, height, focus } = { ...portion.picture, focus: portion.focus };
    box = { width: frame.clientWidth, height: frame.clientHeight, ratio: width / height, focus };
    image.style.width = `${box.height * box.ratio}px`;
    image.style.height = `${box.height}px`;
    page.style.setProperty('--space', `${stageSpace(box)}px`);
    place(window.scrollY);
  };

  onScroll(place);
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    measure();
  });

  return {
    show(next: Portion | null) {
      portion = next;
      measure();
    },
  };
}
