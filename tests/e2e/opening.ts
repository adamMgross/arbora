import { expect, type Page } from './test';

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
  page.evaluate(async () => {
    await document.fonts.ready;
    const image = document.querySelector<HTMLImageElement>('.opening-stage img')!;
    const stage = document.querySelector('.opening-stage')!;
    return Math.ceil(stage.clientHeight - (stage.clientWidth * image.height) / image.width);
  });

/** The picture once the stylesheet has applied, since WebKit runs scripts before it does. */
export async function filledPicture(page: Page) {
  await expect
    .poll(async () => {
      const { top, bottom, stage } = await picture(page);
      return Math.abs(bottom - top - stage);
    })
    .toBeLessThan(1);
  return picture(page);
}
