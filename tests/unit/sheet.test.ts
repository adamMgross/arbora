import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { sheetPdf, wrapLines, type SheetContent } from '../../src/lib/sheet';

const root = join(import.meta.dirname, '../..');
const read = (path: string) => readFileSync(join(root, path));
const font = (path: string) => read(`node_modules/@fontsource/${path}.woff`);
const fonts = {
  display: font('cormorant-garamond/files/cormorant-garamond-latin-500-normal'),
  italic: font('cormorant-garamond/files/cormorant-garamond-latin-500-italic'),
  body: font('eb-garamond/files/eb-garamond-latin-400-normal'),
};
const voice = { text: 'Short words.', source: 'A source' };
const content: SheetContent = {
  title: 'Spring equinox',
  picture: read('src/assets/stage/p10.jpg'),
  reader: voice,
  answer: voice,
  together: voice,
  question: 'What are you beginning?',
  closing: voice,
};

describe('wrapLines', () => {
  const measure = (line: string) => line.length;
  it('breaks between words and loses none of them', () => {
    const text = 'One generation passeth away, and another generation cometh';
    const lines = wrapLines(text, 20, measure);
    expect(lines.every((line) => line.length <= 20)).toBe(true);
    expect(lines.join(' ')).toBe(text);
  });
  it('gives a word wider than the panel a line of its own', () => {
    expect(wrapLines('a immeasurable b', 5, measure)).toEqual(['a', 'immeasurable', 'b']);
  });
});

describe('sheetPdf', () => {
  it('is one Letter page, so it prints on one side of one sheet', async () => {
    const pdf = await PDFDocument.load(await sheetPdf(content, fonts));
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getPage(0).getSize()).toEqual({ width: 612, height: 792 });
  });

  it('refuses text that would run over a fold', async () => {
    const reader = { text: 'word '.repeat(400).trim(), source: 'A source' };
    await expect(sheetPdf({ ...content, reader }, fonts)).rejects.toThrow('overflows');
  });

  it('comes out the same each time, so an unchanged sheet is not a changed file', async () => {
    const [a, b] = await Promise.all([sheetPdf(content, fonts), sheetPdf(content, fonts)]);
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(true);
  });
});
