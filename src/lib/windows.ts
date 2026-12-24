import { getEntry } from 'astro:content';
import { stagePicture } from './pictures';
import type { WindowData } from './today-view';

export async function windowData(): Promise<WindowData> {
  const { terms, windows, pictures } = (await getEntry('year', 'year'))!.data;
  return {
    terms,
    windows: await Promise.all(
      windows.map(async (name, i) => {
        const { ground, ink, focus, ...record } = pictures[i]!;
        return { name, ground, ink, focus, picture: await stagePicture(i, record) };
      }),
    ),
  };
}

export const inlineJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
