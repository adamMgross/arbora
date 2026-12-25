import { spawnSync } from 'node:child_process';
import { stripVTControlCharacters } from 'node:util';
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const repo = join(import.meta.dirname, '../..');
let work: string;

function build(dir: string) {
  const result = spawnSync('npx', ['astro', 'build'], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, BASE_PATH: '/' },
  });
  return { ok: result.status === 0, output: stripVTControlCharacters(`${result.stdout}${result.stderr}`) };
}

function freshCopy() {
  const dir = mkdtempSync(join(tmpdir(), 'arbora-integrity-'));
  for (const entry of [
    'package.json',
    'astro.config.mjs',
    'tsconfig.json',
    'src',
    'public',
    'integrations',
    'deploy',
  ]) {
    cpSync(join(repo, entry), join(dir, entry), { recursive: true });
  }
  symlinkSync(join(repo, 'node_modules'), join(dir, 'node_modules'));
  return dir;
}

describe('content integrity', () => {
  beforeAll(() => {
    work = freshCopy();
  });
  afterAll(() => rmSync(work, { recursive: true, force: true }));

  it('builds an unmodified copy, so the failures below are caused by the injected defects', () => {
    expect(build(work).ok).toBe(true);
  }, 120_000);

  it('fails the build on a duplicate passage id', () => {
    const dir = freshCopy();
    appendFileSync(
      join(dir, 'src/content/passages/stoics.yml'),
      '- id: stoics-constantly-regard-the-universe\n  text: duplicate\n',
    );
    const { ok, output } = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(ok).toBe(false);
    expect(output).toContain('Duplicate id "stoics-constantly-regard-the-universe" in collection "passages"');
  }, 120_000);

  it('fails the build when a page references a passage that does not exist', () => {
    const dir = freshCopy();
    const page = join(dir, 'src/content/canon/stoics.mdx');
    writeFileSync(
      page,
      readFileSync(page, 'utf8').replace('id="stoics-constantly-regard-the-universe"', 'id="no-such-passage"'),
    );
    const { ok, output } = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(ok).toBe(false);
    expect(output).toContain('Unknown passage id "no-such-passage"');
  }, 120_000);

  it('fails the build when Today names an invocation that does not exist', () => {
    const dir = freshCopy();
    const file = join(dir, 'src/content/today.yml');
    writeFileSync(
      file,
      readFileSync(file, 'utf8').replace('invocation: practice-ancestors', 'invocation: no-such-one'),
    );
    const { ok, output } = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(ok).toBe(false);
    expect(output).toContain('Unknown invocation id "no-such-one"');
  }, 120_000);

  it('fails the build when a canon entry names a parent that does not exist', () => {
    const dir = freshCopy();
    const file = join(dir, 'src/content/canon/stoics.mdx');
    writeFileSync(file, readFileSync(file, 'utf8').replace('parent: philosophy', 'parent: no-such-entry'));
    const { ok, output } = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(ok).toBe(false);
    expect(output).toContain('no-such-entry');
  }, 120_000);

  it('fails the build when a deck card quotes a canon passage that does not exist', () => {
    const dir = freshCopy();
    appendFileSync(
      join(dir, 'src/content/decks/wood.yml'),
      [
        '- id: wood-ghost',
        '  circle: Spirit',
        '  name: Ghost',
        '  from: Nowhere',
        '  picture:',
        '    title: A Ghost',
        '    artist: Nobody',
        "    year: '1850'",
        '    source: https://commons.wikimedia.org/wiki/File:Ghost.jpg',
        '    license: public domain',
        '    alt: Nothing at all.',
        '    focus: [50, 50]',
        '  principle: principle-1',
        '  story: A card that quotes nothing.',
        '  passages:',
        '    - ref: no-such-passage',
        '',
      ].join('\n'),
    );
    cpSync(join(dir, 'src/assets/decks/wood/wood-the-dryads.jpg'), join(dir, 'src/assets/decks/wood/wood-ghost.jpg'));
    const { ok, output } = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(ok).toBe(false);
    expect(output).toContain('no-such-passage');
  }, 120_000);

  it('fails the build when a deck card has no picture master, naming the command that makes one', () => {
    const dir = freshCopy();
    rmSync(join(dir, 'src/assets/decks/wood/wood-the-dryads.jpg'));
    const { ok, output } = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(ok).toBe(false);
    expect(output).toContain('No picture for wood card "wood-the-dryads". Run npm run art:fetch wood.');
  }, 120_000);

  it('fails the build when a chapter has no painting, or no page opens it', () => {
    const dir = freshCopy();
    const chapter = join(dir, 'src/content/chapters/principles-new.mdx');
    writeFileSync(chapter, '---\nheading: New\n---\n\nWords.\n');
    const lost = build(dir);
    const page = join(dir, 'src/content/pages/principles.mdx');
    writeFileSync(page, readFileSync(page, 'utf8').replace('open: [', 'open: [principles-new, '));
    const bare = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(lost.ok).toBe(false);
    expect(lost.output).toContain('No page opens these chapters: principles-new');
    expect(bare.ok).toBe(false);
    expect(bare.output).toContain('The page "principles-new" has no painting');
  }, 240_000);

  it('fails the build when a picture comes from outside Commons or under another license', () => {
    const dir = freshCopy();
    const file = join(dir, 'src/content/decks/wood.yml');
    const yaml = readFileSync(file, 'utf8');
    writeFileSync(file, yaml.replace('license: public domain', 'license: all rights reserved'));
    const license = build(dir);
    writeFileSync(
      file,
      yaml.replace(/source: https:\/\/commons\.wikimedia\.org\/wiki\//, 'source: https://example.com/'),
    );
    const source = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(license.ok).toBe(false);
    expect(license.output).toContain('license');
    expect(source.ok).toBe(false);
    expect(source.output).toContain('source');
  }, 240_000);

  it('fails the build on a field the schema does not define', () => {
    const dir = freshCopy();
    appendFileSync(join(dir, 'src/content/passages/stoics.yml'), '- id: stoics-extra\n  text: x\n  surprise: true\n');
    const { ok } = build(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(ok).toBe(false);
  }, 120_000);
});
