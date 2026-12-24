export interface StageBox {
  width: number;
  height: number;
  ratio: number;
  focus: number;
}

export interface StagePose {
  scale: number;
  x: number;
  y: number;
  veil: number;
}

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

const wholeHeight = ({ width, ratio }: StageBox) => width / ratio;

/** The room the picture takes above the text, in pixels. */
export const stageSpace = (box: StageBox): number => Math.max(box.height, wholeHeight(box));

/** Scale is relative to a picture as tall as the screen. */
export function stagePose(scrollY: number, box: StageBox): StagePose {
  const y = Math.max(0, scrollY);
  const whole = wholeHeight(box);
  const visible = clamp(box.height - y, Math.min(whole, box.height), box.height);
  const height = Math.max(visible, whole);
  const spare = height * box.ratio - box.width;
  const room = box.height - whole;
  return {
    scale: height / box.height,
    x: (-spare * box.focus) / 100 || 0,
    y: Math.min(0, stageSpace(box) - height - y) || 0,
    veil: room > 0 ? clamp(((visible - whole) / room) * 2.2 - 1.2, 0, 1) : clamp(1 - y / (box.height / 3), 0, 1),
  };
}
