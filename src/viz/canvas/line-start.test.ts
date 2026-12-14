import { describe, expect, it } from 'vitest';

import { boxesById, lineStart } from './line-start';
import type { BoxDrawable, LineDrawable } from './types';

const box = (id: string, x: number, y: number, width = 40): BoxDrawable => ({
  kind: 'box',
  id,
  x,
  y,
  width,
  height: 40,
  state: 'default',
  value: id,
});
const line: LineDrawable = {
  kind: 'line',
  id: 'up-b',
  x1: 20,
  y1: 80,
  x2: 20,
  y2: 40,
  tone: 'edge',
  arrow: true,
  joins: { from: 'b', to: 'a' },
};
const ends = { x1: 20, y1: 80, x2: 20, y2: 40 };

describe('where a new line starts', () => {
  const now = boxesById([box('a', 0, 0), box('b', 0, 80)]);

  it('is as far from each box as it ends up', () => {
    const before = boxesById([box('a', 10, 0), box('b', 60, 0)]);
    expect(lineStart(line, before, now)).toEqual({ x1: 80, y1: 0, x2: 30, y2: 40 });
  });

  it('follows the middle of a box that changes width', () => {
    const before = boxesById([box('a', 0, 0), box('b', 0, 80, 60)]);
    expect(lineStart(line, before, now)).toEqual({ ...ends, x1: 30 });
  });

  it('is its own place when a box is new, or the line names none', () => {
    expect(lineStart(line, boxesById([box('a', 0, 0)]), now)).toEqual(ends);
    const { joins: _joins, ...loose } = line;
    expect(lineStart(loose, boxesById([box('b', 60, 0)]), now)).toEqual(ends);
  });
});
