import type { Page } from './test';

export const picture = (page: Page) =>
  page.evaluate(() => {
    const { left, right, top, bottom } = document.querySelector('.opening-stage img')!.getBoundingClientRect();
    const text = document.getElementById('main')!.getBoundingClientRect().top;
    return {
      left,
      right,
      top,
      bottom,
      text,
      width: innerWidth,
      stage: document.querySelector('.opening-stage')!.clientHeight,
    };
  });

export const wholeAt = (page: Page) =>
  page.evaluate(() => {
    const image = document.querySelector<HTMLImageElement>('.opening-stage img')!;
    const stage = document.querySelector('.opening-stage')!;
    return stage.clientHeight - (stage.clientWidth * image.height) / image.width;
  });
