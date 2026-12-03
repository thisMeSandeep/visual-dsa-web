import { describe, expect, it } from 'vitest';

import { bubbleFrames } from './bubble-trace';

describe('bubbleFrames', () => {
  it('ends with the row sorted and every value in place', () => {
    const frames = bubbleFrames([5, 2, 6, 3, 8, 1]);
    const last = frames.at(-1)!;
    expect(last.items.map((item) => item.value)).toEqual([1, 2, 3, 5, 6, 8]);
    expect(last.sortedFrom).toBe(0);
  });

  it('shows a comparison before each swap, and the swap with the same pair marked', () => {
    const frames = bubbleFrames([2, 1]);
    expect(frames[1]).toMatchObject({
      compare: [0, 1],
      caption: 'Compare **2** and **1**. 2 is bigger, so they swap.',
    });
    expect(frames[2]!.items.map((item) => item.value)).toEqual([1, 2]);
    expect(frames[2]!.compare).toEqual([0, 1]);
  });

  it('stops early when a pass swaps nothing', () => {
    const frames = bubbleFrames([1, 2, 3, 4]);
    expect(frames.some((frame) => frame.caption.startsWith('That pass swapped nothing'))).toBe(
      true,
    );
    expect(frames.filter((frame) => frame.compare)).toHaveLength(3);
  });
});
