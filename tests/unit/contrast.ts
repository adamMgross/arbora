const channel = (hex: string, at: number) => {
  const c = parseInt(hex.slice(at, at + 2), 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};
const mix = (ink: string, ground: string, share: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(ink.slice(i, i + 2), 16) * share + parseInt(ground.slice(i, i + 2), 16) * (1 - share))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

/** Quiet text is set at 78 percent of the ink. */
export const readable = (ink: string, ground: string) => ({
  body: contrast(ink, ground),
  quiet: contrast(mix(ink, ground, 0.78), ground),
});
