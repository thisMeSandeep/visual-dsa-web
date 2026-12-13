import { describe, it, expect } from 'vitest';

import {
  createIntervals,
  intervalsToScene,
  traceIntervals,
  type IntervalProblem,
} from '@/engine/algorithms/patterns';

import type { Drawable } from '../../canvas/types';
import { SIZES } from '../../sizes.fixture';
import { layoutTimeline } from './layout';

type Of<K extends Drawable['kind']> = Extract<Drawable, { kind: K }>;

const byId = <K extends Drawable['kind']>(drawables: Drawable[], id: string, _kind: K) =>
  drawables.find((d) => d.id === id) as Of<K>;
const model = (problem: IntervalProblem, ...pairs: [number, number][]) =>
  createIntervals(
    problem,
    pairs.map(([start, end]) => ({ start, end })),
  );
const layout = (...args: Parameters<typeof model>) =>
  layoutTimeline(intervalsToScene(model(...args)), SIZES);
const centreOf = (box: Of<'box'>) => box.x + box.width / 2;

describe('layoutTimeline', () => {
  it('puts each bar’s edges on its start and end, one lane each', () => {
    const { drawables } = layout('merge', [1, 4], [3, 6]);
    const first = byId(drawables, 'interval-0', 'box');
    const second = byId(drawables, 'interval-1', 'box');
    const tick = (value: number) => byId(drawables, `timeline-tick-${value}`, 'text').x;
    expect(first.x).toBeCloseTo(tick(1));
    expect(first.x + first.width).toBeCloseTo(tick(4));
    expect(second.x).toBeCloseTo(tick(3));
    expect(second.y - first.y).toBe(SIZES.timelineLaneHeight + SIZES.timelineLaneGap);
  });

  it('keeps the number line the same width, numbering fewer ticks on a longer one', () => {
    const short = layout('merge', [1, 4], [3, 6]);
    const long = layout('merge', [0, 4], [3, 20]);
    expect(long.width).toBe(short.width);
    const ticks = (drawables: Drawable[]) =>
      drawables.filter((d): d is Of<'text'> => d.id.startsWith('timeline-tick'));
    expect(ticks(short.drawables).map((d) => d.text)).toEqual(['1', '2', '3', '4', '5', '6']);
    expect(
      ticks(long.drawables)
        .map((d) => d.text)
        .slice(0, 3),
    ).toEqual(['0', '2', '4']);
  });

  it('writes a short bar’s text beside it, on the side with room', () => {
    const { drawables, width } = layout('merge', [0, 1], [19, 20], [0, 20]);
    const text = (id: string) => byId(drawables, `${id}-text`, 'text');
    const box = (id: string) => byId(drawables, id, 'box');
    expect(text('interval-0').x).toBeGreaterThan(box('interval-0').x + box('interval-0').width);
    expect(text('interval-1').x).toBeLessThan(box('interval-1').x);
    expect(text('interval-2').x).toBeCloseTo(centreOf(box('interval-2')));
    for (const d of drawables) {
      if (d.kind === 'box') expect(d.x + d.width).toBeLessThanOrEqual(width);
    }
  });

  it('never writes over a neighbour in a shared lane', () => {
    const done = traceIntervals(model('keep', [8, 9], [9, 10], [10, 11], [0, 20])).model;
    const { drawables } = layoutTimeline(intervalsToScene(done), SIZES);
    const boxes = drawables.filter((d): d is Of<'box'> => d.kind === 'box');
    const half = (text: string) => (text.length * SIZES.fontLabel * SIZES.monoAdvance) / 2;
    for (const text of drawables.filter((d): d is Of<'text'> => d.id.endsWith('-text'))) {
      const own = `${text.id.slice(0, -'-text'.length)}`;
      for (const box of boxes) {
        if (box.id === own || Math.abs(box.y + box.height / 2 - text.y) > 1) continue;
        const clear =
          text.x + half(text.text) <= box.x + 1 ||
          text.x - half(text.text) >= box.x + box.width - 1;
        expect(clear, `${text.text} over ${box.id}`).toBe(true);
      }
    }
  });

  it('moves the line with the sweep, behind the bars, and keeps the size through every step', () => {
    const { steps } = traceIntervals(model('rooms', [1, 4], [2, 7], [3, 5], [4, 6])).trace;
    const layouts = steps.map((step) => layoutTimeline(step.scene, SIZES));
    expect(new Set(layouts.map(({ height }) => height)).size).toBe(1);
    expect(new Set(layouts.map(({ width }) => width)).size).toBe(1);
    const xs = layouts.slice(1, -1).map(({ drawables }) => {
      const at = drawables.findIndex((d) => d.id === 'timeline-line');
      expect(at).toBeLessThan(drawables.findIndex((d) => d.kind === 'box'));
      return (drawables[at] as Of<'line'>).x1;
    });
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });

  it('sets the result apart from the input, and names its lanes once they are used', () => {
    const before = layout('keep', [1, 4], [2, 6]).drawables;
    expect(byId(before, 'timeline-lane-2', 'text')).toBeUndefined();
    const done = traceIntervals(model('keep', [1, 4], [2, 6])).model;
    const after = layoutTimeline(intervalsToScene(done), SIZES).drawables;
    expect(byId(after, 'timeline-lane-2', 'text').text).toBe('kept');
    const gap = byId(after, 'interval-0', 'box').y - byId(after, 'interval-1', 'box').y;
    expect(gap).toBe(SIZES.timelineLaneHeight + SIZES.timelineLaneGap + SIZES.levelGap);
  });

  it('draws an empty number line with no intervals', () => {
    const { drawables } = layout('merge');
    expect(drawables.some((d) => d.kind === 'box')).toBe(false);
    expect(byId(drawables, 'timeline-axis', 'path').path).not.toMatch(/NaN|Infinity/);
  });
});
