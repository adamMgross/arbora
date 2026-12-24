import { describe, expect, it } from 'vitest';
import { stagePose, stageSpace, type StageBox } from '../../src/lib/stage';

const phone: StageBox = { width: 393, height: 660, ratio: 2600 / 1344, focus: 34 };
const tall: StageBox = { width: 393, height: 660, ratio: 698 / 1600, focus: 50 };
const shown = (box: StageBox, scale: number) => ({
  width: box.height * box.ratio * scale,
  height: box.height * scale,
});

describe('stagePose', () => {
  it('fills the screen at the top of the page, with no gap at either side', () => {
    const pose = stagePose(0, phone);
    const picture = shown(phone, pose.scale);
    expect(picture.height).toBe(phone.height);
    expect(pose.x).toBeLessThanOrEqual(0);
    expect(pose.x + picture.width).toBeGreaterThanOrEqual(phone.width);
    expect(pose.veil).toBe(1);
  });

  it('shows the whole picture, edge to edge and uncropped, once it has drawn back', () => {
    const pose = stagePose(phone.height - phone.width / phone.ratio, phone);
    const picture = shown(phone, pose.scale);
    expect(picture.width).toBeCloseTo(phone.width, 6);
    expect(pose.x).toBeCloseTo(0, 6);
    expect(pose.y).toBeCloseTo(0, 6);
    expect(pose.veil).toBe(0);
  });

  it('keeps the foot of the picture on the top of the text at every scroll position', () => {
    for (let y = 0; y <= 1500; y += 7) {
      const pose = stagePose(y, phone);
      expect(pose.y + shown(phone, pose.scale).height).toBeCloseTo(stageSpace(phone) - y, 6);
    }
  });

  it('never leaves a side of the screen bare on the way back', () => {
    for (const focus of [0, 34, 100]) {
      for (let y = 0; y <= 600; y += 7) {
        const pose = stagePose(y, { ...phone, focus });
        expect(pose.x).toBeLessThanOrEqual(1e-9);
        expect(pose.x + shown(phone, pose.scale).width).toBeGreaterThanOrEqual(phone.width - 1e-9);
      }
    }
  });

  it('holds still when the page is pulled down past its top', () => {
    expect(stagePose(-80, phone)).toEqual(stagePose(0, phone));
  });

  it('lets a picture taller than the screen scroll by, already whole', () => {
    expect(stageSpace(tall)).toBeCloseTo(tall.width / tall.ratio, 6);
    const start = stagePose(0, tall);
    expect(shown(tall, start.scale).width).toBeCloseTo(tall.width, 6);
    expect(start.x).toBeCloseTo(0, 6);
    expect(stagePose(300, tall).y).toBeCloseTo(-300, 6);
  });
});
