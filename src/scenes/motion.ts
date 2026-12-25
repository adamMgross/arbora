const query = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

export const reducedMotion = (): boolean => query?.matches ?? false;

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, reducedMotion() ? 0 : ms));
}

const SLOWEST_PICTURE_MS = 6000;

export async function pictureReady(image: HTMLImageElement): Promise<void> {
  await Promise.race([
    image.decode().catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, SLOWEST_PICTURE_MS)),
  ]);
}
