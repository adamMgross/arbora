import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { plain } from '../lib/inline';
import { windowPictureId } from '../lib/pictures';
import { sheetPdf, type SheetVoice } from '../lib/sheet';

const read = (path: string) => readFileSync(join(process.cwd(), path));
const font = (family: string, face: string) =>
  read(`node_modules/@fontsource/${family}/files/${family}-latin-${face}.woff`);

async function voice({ id }: { id: string }): Promise<SheetVoice> {
  const passage = await getEntry('passages', id);
  if (!passage?.data.checked) throw new Error(`Passage "${id}" on a printed sheet has no checked source`);
  return { text: plain(passage.data.text), source: plain(passage.data.cite ?? passage.data.attribution ?? '') };
}

export const getStaticPaths = (async () =>
  (await getCollection('sheets')).map((sheet) => ({
    params: { sheet: sheet.id },
    props: { sheet },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ sheet: CollectionEntry<'sheets'> }> = async ({ props }) => {
  const { title, question, ...refs } = props.sheet.data;
  const portion = await getEntry(refs.portion);
  if (!portion) throw new Error(`Unknown portion "${refs.portion.id}"`);
  const [reader, answer, together, closing] = (await Promise.all(
    [portion.data.text.passage, portion.data.answer.passage, refs.together, refs.closing].map(voice),
  )) as [SheetVoice, SheetVoice, SheetVoice, SheetVoice];
  const picture = read(`src/assets/stage/${windowPictureId(portion.data.window - 1)}.jpg`);
  const pdf = await sheetPdf(
    { title, question, picture, reader, answer, together, closing },
    {
      display: font('cormorant-garamond', '500-normal'),
      italic: font('cormorant-garamond', '500-italic'),
      body: font('eb-garamond', '400-normal'),
    },
  );
  return new Response(Buffer.from(pdf), { headers: { 'Content-Type': 'application/pdf' } });
};
