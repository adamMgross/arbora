import fontkit from '@pdf-lib/fontkit';
import {
  PDFDocument,
  concatTransformationMatrix,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';

export interface SheetVoice {
  text: string;
  source: string;
}

export interface SheetContent {
  title: string;
  picture: Uint8Array;
  reader: SheetVoice;
  answer: SheetVoice;
  together: SheetVoice;
  question: string;
  closing: SheetVoice;
}

export interface SheetFonts {
  display: Uint8Array;
  italic: Uint8Array;
  body: Uint8Array;
}

type Style = 'label' | 'words' | 'answer' | 'source' | 'title';
type Block = { style: Style; text: string } | { image: PDFImage } | { lines: number };

const LETTER = { width: 612, height: 792 };
const PANEL = { width: LETTER.width / 2, height: LETTER.height / 2, margin: 32 };
const TEXT_WIDTH = PANEL.width - 2 * PANEL.margin;
const INK = rgb(0.15, 0.13, 0.11);
const RUST = rgb(0.5, 0.2, 0.12);
const RULE = rgb(0.75, 0.71, 0.66);
const PICTURE_HEIGHT = 250;
const NAME_LINE = 25;
const STYLES = {
  title: { size: 27, leading: 1.1, before: 18, color: INK },
  label: { size: 11.5, leading: 1.3, before: 24, color: RUST },
  words: { size: 16.5, leading: 1.22, before: 5, color: INK },
  answer: { size: 16.5, leading: 1.22, before: 5, color: INK },
  source: { size: 10, leading: 1.3, before: 6, color: INK },
} as const;

export function wrapLines(text: string, width: number, measure: (line: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const longer = line ? `${line} ${word}` : word;
    if (line && measure(longer) > width) {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  return line ? [...lines, line] : lines;
}

function imageSize(image: PDFImage) {
  const scale = Math.min(PICTURE_HEIGHT / image.height, TEXT_WIDTH / image.width);
  return { width: image.width * scale, height: image.height * scale };
}

export async function sheetPdf(content: SheetContent, files: SheetFonts): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`${content.title}, for the table`);
  pdf.setCreationDate(new Date(0));
  pdf.setModificationDate(new Date(0));
  const [display, italic, body] = (await Promise.all(
    [files.display, files.italic, files.body].map((file) => pdf.embedFont(file, { subset: true })),
  )) as [PDFFont, PDFFont, PDFFont];
  const fonts: Record<Style, PDFFont> = { title: display, words: display, answer: italic, label: body, source: body };
  const image = await pdf.embedJpg(content.picture);
  const page = pdf.addPage([LETTER.width, LETTER.height]);

  const linesOf = (block: { style: Style; text: string }) =>
    wrapLines(block.text, TEXT_WIDTH, (line) => fonts[block.style].widthOfTextAtSize(line, STYLES[block.style].size));

  const heightOf = (block: Block): number => {
    if ('image' in block) return imageSize(block.image).height;
    if ('lines' in block) return block.lines * NAME_LINE;
    const { size, leading, before } = STYLES[block.style];
    return before + linesOf(block).length * size * leading;
  };

  const drawPanel = (target: PDFPage, column: 0 | 1, row: 'top' | 'bottom', blocks: Block[]) => {
    const left = column * PANEL.width;
    target.pushOperators(
      pushGraphicsState(),
      row === 'top'
        ? concatTransformationMatrix(-1, 0, 0, -1, left + PANEL.width, LETTER.height)
        : concatTransformationMatrix(1, 0, 0, 1, left, 0),
    );
    const total = blocks.reduce((sum, block) => sum + heightOf(block), 0);
    if (total > PANEL.height - PANEL.margin) throw new Error(`The sheet "${content.title}" has a panel that overflows`);
    let y = (PANEL.height + total) / 2;
    for (const block of blocks) {
      if ('image' in block) {
        const size = imageSize(block.image);
        y -= size.height;
        target.drawImage(block.image, { x: PANEL.margin, y, ...size });
      } else if ('lines' in block) {
        for (let i = 0; i < block.lines; i++) {
          y -= NAME_LINE;
          const end = { x: PANEL.width - PANEL.margin, y };
          target.drawLine({ start: { x: PANEL.margin, y }, end, thickness: 0.6, color: RULE });
        }
      } else {
        const { size, leading, before, color } = STYLES[block.style];
        y -= before;
        for (const line of linesOf(block)) {
          y -= size * leading;
          target.drawText(line, { x: PANEL.margin, y: y + size * 0.28, size, font: fonts[block.style], color });
        }
      }
    }
    target.pushOperators(popGraphicsState());
  };

  const voice = (label: string, { text, source }: SheetVoice, style: Style = 'words'): Block[] => [
    { style: 'label', text: label },
    { style, text },
    { style: 'source', text: source },
  ];

  drawPanel(page, 1, 'bottom', [
    { image },
    { style: 'title', text: content.title },
    { style: 'source', text: 'For the table' },
  ]);
  drawPanel(page, 1, 'top', [
    ...voice('One reader', content.reader),
    ...voice('Another answers', content.answer, 'answer'),
  ]);
  drawPanel(page, 0, 'top', [
    ...voice('All, before eating', content.together),
    { style: 'label', text: 'If the table wants a question' },
    { style: 'words', text: content.question },
    { style: 'source', text: 'You may pass.' },
  ]);
  drawPanel(page, 0, 'bottom', [
    ...voice('Before leaving', content.closing),
    { style: 'label', text: 'Who was here' },
    { lines: 5 },
  ]);
  return pdf.save();
}
