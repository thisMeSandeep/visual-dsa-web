import { describe, it, expect } from 'vitest';
import { config } from '@/config';

import { createRng } from '../../core/rng';
import type { Step } from '../../core/types';
import { createIntervals, mergeSpans, type IntervalProblem, type Span } from './interval-model';
import { traceIntervals } from './merge-intervals';

const { range, maxIntervals } = config.patterns.intervals;

const spans = (...pairs: [number, number][]): Span[] =>
  pairs.map(([start, end]) => ({ start, end }));
const run = (problem: IntervalProblem, list: Span[], added?: Span) =>
  traceIntervals(createIntervals(problem, list, added));
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine);
const keys = (steps: readonly Step[]) =>
  steps.map((step) => ('key' in step.caption ? step.caption.key : ''));
const cell = (step: Step, id: string) => {
  const found = step.scene.elements.find((element) => element.id === id);
  if (found?.kind !== 'cell' || found.slot.type !== 'span') throw new Error(`No bar ${id}`);
  return { ...found.slot, state: found.state };
};

/** Random lists, the same every run. */
const samples = Array.from({ length: 150 }, (_, seed) => {
  const rng = createRng(seed + 1);
  const one = (): Span => {
    const start = rng.int(range.min, range.max - 1);
    return { start, end: rng.int(start + 1, range.max) };
  };
  return { list: Array.from({ length: rng.int(0, maxIntervals) }, one), added: one() };
});

/** Whether time t..t+1 is inside any of the spans. */
const covers = (list: readonly Span[], t: number) =>
  list.some((span) => span.start <= t && t < span.end);
const times = Array.from({ length: range.max - range.min }, (_, i) => range.min + i);

describe('merge', () => {
  it('joins what overlaps, touches or is inside, and keeps what is apart', () => {
    const { trace, model } = run('merge', spans([7, 11], [1, 4], [8, 9], [3, 5], [12, 14]));
    expect(model.merged).toEqual(spans([1, 5], [7, 11], [12, 14]));
    expect(trace.result).toBe(3);
    expect(keys(trace.steps)).toEqual([
      'iv.merge.sorted',
      'iv.merge.first',
      'iv.merge.check',
      'iv.merge.grow',
      'iv.merge.check',
      'iv.merge.add',
      'iv.merge.check',
      'iv.merge.inside',
      'iv.merge.check',
      'iv.merge.add',
      'iv.merge.done',
    ]);
    expect(run('merge', spans([1, 4], [4, 6])).model.merged).toEqual(spans([1, 6]));
  });

  it('grows the merged bar in place, with the line on the end it compares with', () => {
    const { steps } = run('merge', spans([1, 4], [3, 6])).trace;
    const check = steps[2]!;
    const grow = steps[3]!;
    expect(cell(check, 'merged-0')).toMatchObject({ start: 1, end: 4, state: 'active' });
    expect(check.scene.meta).toMatchObject({ line: 4, lineLabel: 'end 4' });
    expect(cell(grow, 'merged-0')).toMatchObject({ start: 1, end: 6, lane: 2 });
  });

  it('covers exactly the same times as its input, with gaps between', () => {
    for (const { list } of samples) {
      const { merged } = run('merge', list).model;
      for (const t of times) expect(covers(merged, t)).toBe(covers(list, t));
      merged.slice(1).forEach((span, i) => expect(span.start).toBeGreaterThan(merged[i]!.end));
      expect(merged).toEqual(mergeSpans(list));
    }
  });

  it('sorts on its own, moving each bar to its lane and leaving the model unsolved', () => {
    const { trace, model } = traceIntervals(
      createIntervals('merge', spans([3, 5], [1, 4])),
      'sort',
    );
    expect(trace.steps.map((step) => cell(step, 'interval-0').lane)).toEqual([0, 1]);
    expect(model.merged).toEqual([]);
    expect(model.order).toBe('start');
  });
});

describe('insert', () => {
  it('copies what is before, takes in what overlaps, then copies the rest', () => {
    const list = spans([1, 3], [5, 7], [8, 10], [12, 14]);
    const { trace, model } = run('insert', list, { start: 6, end: 9 });
    expect(model.merged).toEqual(spans([1, 3], [5, 10], [12, 14]));
    expect(lines(trace.steps)).toEqual([
      'ins-start',
      'ins-before',
      'ins-absorb',
      'ins-absorb',
      'ins-place',
      'ins-after',
      'ins-done',
    ]);
    expect(cell(trace.steps[3]!, 'new')).toMatchObject({ start: 5, end: 10 });
  });

  it('gives what merging everything would, wherever the new one goes', () => {
    for (const { list, added } of samples) {
      const { trace, model } = run('insert', list, added);
      expect(model.merged).toEqual(mergeSpans([...list, added]));
      expect(trace.result).toBe(model.merged.length);
    }
  });

  it('merges an untidy list first and says so, and runs the same way twice', () => {
    const { trace, model } = run('insert', spans([5, 8], [1, 6]), { start: 10, end: 11 });
    expect(keys(trace.steps)[0]).toBe('iv.ins.tidied');
    expect(model.items).toHaveLength(1);
    expect(traceIntervals(model).trace).toEqual(trace);
  });

  it('needs an interval to insert', () => {
    expect(() => createIntervals('insert', [])).toThrow(RangeError);
  });
});

describe('meeting rooms', () => {
  it('opens a room only when every room is busy, and gives rooms back first', () => {
    const list = spans([2, 7], [8, 10], [1, 4], [4, 6], [3, 5]);
    const { trace, model } = run('rooms', list);
    expect(trace.result).toBe(3);
    // 4–6 starts as 1–4 ends, so it takes over its room.
    const ends = trace.steps.find((step) => step.scene.meta?.line === 4)!;
    expect(ends.codeLine).toBe('rooms-free');
    expect(Object.values(model.placed)).toEqual([0, 1, 2, 0, 0]);
    const last = trace.steps.at(-1)!;
    expect(last.scene.meta).toMatchObject({ lineLabel: 'time 3', answer: 3 });
    expect(last.scene.elements.filter((e) => 'state' in e && e.state === 'found')).toHaveLength(3);
  });

  it('finds the most going on at once, never putting two clashing meetings in one room', () => {
    for (const { list } of samples) {
      const { trace, model } = run('rooms', list);
      const most = Math.max(
        0,
        ...times.map((t) => list.filter((span) => covers([span], t)).length),
      );
      expect(trace.result).toBe(most);
      for (const a of model.items) {
        for (const b of model.items) {
          if (a === b || model.placed[a.id] !== model.placed[b.id]) continue;
          expect(a.end <= b.start || b.end <= a.start).toBe(true);
        }
      }
    }
  });

  it('keeps the lanes it will need from the first step, so the drawing never resizes', () => {
    const { steps } = run('rooms', spans([1, 4], [2, 5], [3, 6])).trace;
    const lanes = steps.map((step) => String(step.scene.meta?.lanes).split('|').length);
    expect(new Set(lanes)).toEqual(new Set([6]));
  });
});

describe('most that do not overlap', () => {
  it('keeps the one that ends first each time, and skips what clashes', () => {
    const list = spans([1, 8], [2, 4], [3, 6], [5, 7], [7, 10], [9, 12]);
    const { trace } = run('keep', list);
    expect(trace.result).toBe(3);
    expect(lines(trace.steps)).toEqual([
      'keep-sort',
      'keep-take',
      'keep-skip',
      'keep-take',
      'keep-skip',
      'keep-take',
      'keep-skip',
      'keep-done',
    ]);
  });

  it('is as many as any choice of them could keep', () => {
    for (const { list } of samples) {
      let best = 0;
      for (let pick = 0; pick < 2 ** list.length; pick++) {
        const chosen = list
          .filter((_, i) => (pick >> i) & 1)
          .sort((a, b) => a.start - b.start || a.end - b.end);
        const apart = chosen.slice(1).every((span, i) => span.start >= chosen[i]!.end);
        if (apart) best = Math.max(best, chosen.length);
      }
      expect(run('keep', list).trace.result).toBe(best);
    }
  });
});

describe('every interval problem', () => {
  it('says there is nothing to do with no intervals', () => {
    for (const problem of ['merge', 'rooms', 'keep'] as const) {
      const { trace } = run(problem, []);
      expect(keys(trace.steps)).toEqual(['iv.empty']);
      expect(trace.result).toBe(0);
    }
  });

  it('refuses intervals the number line can’t draw', () => {
    const tooMany = Array.from({ length: maxIntervals + 1 }, () => ({ start: 1, end: 2 }));
    expect(() => createIntervals('merge', tooMany)).toThrow(/At most 6/);
    expect(() => createIntervals('merge', spans([4, 4]))).toThrow(/ends after it starts/);
    expect(() => createIntervals('merge', spans([1, range.max + 1]))).toThrow(/whole numbers/);
  });

  it('describes the lanes, the line and the answer', () => {
    const { steps } = run('merge', spans([3, 6], [1, 4])).trace;
    expect(steps[2]!.a11y).toBe(
      'Number line from 1 to 6. By start: 1 to 4, 3 to 6 (current). Merged: 1 to 4 (current). The line marks end 4.',
    );
    expect(steps.at(-1)!.a11y).toBe(
      'Number line from 1 to 6. By start: 1 to 4, 3 to 6. Merged: 1 to 6 (answer). The answer is 1.',
    );
  });
});
