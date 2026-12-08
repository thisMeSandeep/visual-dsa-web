import { describe, it, expect } from 'vitest';

import type { Scene, SceneElement, Trace } from '../../core/types';
import {
  createPeakArray,
  createRotatedArray,
  createShip,
  loadDays,
  tracePeak,
  traceRotated,
  traceShip,
} from './modified-binary-search';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const lines = (trace: Trace) => trace.steps.flatMap((step) => step.codeLine ?? []);
const keys = (trace: Trace) =>
  trace.steps.map((step) => ('key' in step.caption ? step.caption.key : step.caption.text));
const numbers = (text: string) => text.split(' ');
/** A row's cells as [slot, value, state]. */
const row = (scene: Scene, label: string) =>
  scene.elements
    .filter((e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === label)
    .map((cell) => [cell.slot.type === 'row' ? cell.slot.index : -1, cell.value, cell.state]);
const values = (scene: Scene) =>
  scene.elements.flatMap((e) => (e.kind === 'cell' && e.slot.type === 'index' ? [e.value] : []));

describe('modified binary search: the rotated array', () => {
  it('sorts the numbers once each, then rotates them', () => {
    const model = createRotatedArray(numbers('7 0 2 4 5 6 1 2'), 4);
    const scene = traceRotated(model, { type: 'whichHalf' }).trace.steps[0]!.scene;
    expect(values(scene)).toEqual(numbers('5 6 7 0 1 2 4'));
  });

  it('finds the target, choosing a half by which one is sorted', () => {
    // 4 5 6 7 0 1 2: 7 then 1 are checked before 0 is found.
    const model = createRotatedArray(numbers('0 1 2 4 5 6 7'), 3);
    const { trace } = traceRotated(model, { type: 'search', target: 0 });
    expect(trace.result).toBe(4);
    expect(lines(trace)).toEqual([
      'rot-init',
      'rot-mid',
      'rot-left-sorted',
      'rot-left-out',
      'rot-mid',
      'rot-left-sorted',
      'rot-left-in',
      'rot-mid',
      'rot-found',
    ]);
  });

  it('shows the sorted half as a row under it', () => {
    const model = createRotatedArray(numbers('0 1 2 4 5 6 7'), 3);
    const { trace } = traceRotated(model, { type: 'search', target: 0 });
    const half = trace.steps[lines(trace).indexOf('rot-left-sorted')]!.scene;
    expect(row(half, 'sorted half').map(([, value]) => value)).toEqual(numbers('4 5 6 7'));
  });

  it('finds every value at every rotation, and misses one that isn’t there', () => {
    const sorted = numbers('2 5 8 12 16 23 38');
    for (let rotation = 0; rotation < sorted.length; rotation++) {
      const model = createRotatedArray(sorted, rotation);
      const shown = values(traceRotated(model, { type: 'whichHalf' }).trace.steps[0]!.scene);
      for (const value of sorted) {
        const { trace } = traceRotated(model, { type: 'search', target: Number(value) });
        expect(shown[trace.result as number]).toBe(value);
      }
      const missing = traceRotated(model, { type: 'search', target: 3 }).trace;
      expect(missing.result).toBe(-1);
      expect(lines(missing).at(-1)).toBe('rot-not-found');
    }
  });

  it('shows which half is sorted, and stops there', () => {
    const { trace } = traceRotated(createRotatedArray(numbers('1 2 3 4 5 6 7'), 5), {
      type: 'whichHalf',
    });
    expect(lines(trace)).toEqual(['rot-init', 'rot-mid', 'rot-right-sorted']);
  });
});

describe('modified binary search: find a peak', () => {
  it('walks uphill to a peak', () => {
    const { trace } = tracePeak(createPeakArray(numbers('1 3 5 4 2 6 1')));
    const a = numbers('1 3 5 4 2 6 1').map(Number);
    const peak = trace.result as number;
    expect(a[peak]! >= (a[peak - 1] ?? -Infinity) && a[peak]! >= (a[peak + 1] ?? -Infinity)).toBe(
      true,
    );
    expect(lines(trace).at(-1)).toBe('peak-done');
    expect(keys(trace)).toContain('mbs.peak.right');
  });

  it('finds the end of a rising or a falling array', () => {
    expect(tracePeak(createPeakArray(numbers('1 2 3 4'))).trace.result).toBe(3);
    expect(tracePeak(createPeakArray(numbers('9 7 4 1'))).trace.result).toBe(0);
    expect(keys(tracePeak(createPeakArray(['5'])).trace)).toEqual([
      'mbs.peak.one',
      'mbs.peak.done',
    ]);
  });

  it('finds a peak in every small array', () => {
    for (const text of ['3 1 2', '1 2 1 2 1', '2 2 2', '5 1 5 1 5 1', '1 9 9 1']) {
      const a = numbers(text).map(Number);
      const peak = tracePeak(createPeakArray(numbers(text))).trace.result as number;
      expect(a[peak]!).toBeGreaterThanOrEqual(a[peak - 1] ?? -Infinity);
      expect(a[peak]!).toBeGreaterThanOrEqual(a[peak + 1] ?? -Infinity);
    }
  });
});

describe('modified binary search: search on the answer', () => {
  it('loads weights in order, starting a new day when one won’t fit', () => {
    expect(loadDays([2, 3, 1, 2, 4], 5)).toEqual([[2, 3], [1, 2], [4]]);
    expect(loadDays([2, 3, 1, 2, 4], 4)).toEqual([[2], [3, 1], [2], [4]]);
  });

  it('finds the smallest capacity that ships within the days', () => {
    const { trace } = traceShip(createShip([2, 3, 1, 2, 4], 3));
    expect(trace.result).toBe(5);
    expect(keys(trace).at(-1)).toBe('mbs.cap.done');
  });

  it('marks each checked capacity as working or not, under it', () => {
    const { trace } = traceShip(createShip([2, 3, 1, 2, 4], 3));
    // Capacities 4…12: checks 8, 6, 5, 4.
    expect(row(trace.steps.at(-1)!.scene, 'days')).toEqual(
      expect.arrayContaining([
        [4, '2', 'found'],
        [2, '2', 'found'],
        [1, '3', 'found'],
        [0, '4', 'error'],
      ]),
    );
  });

  it('agrees with checking every capacity in turn', () => {
    const sets: [number[], number][] = [
      [[1, 2, 3, 1, 1], 2],
      [[3, 2, 2, 4], 3],
      [[5, 1, 1], 1],
      [[1, 1, 1, 1], 4],
      [[4, 4, 4], 2],
    ];
    for (const [weights, days] of sets) {
      const total = weights.reduce((sum, w) => sum + w, 0);
      let expected = Math.max(...weights);
      while (loadDays(weights, expected).length > days && expected < total) expected++;
      expect(traceShip(createShip(weights, days)).trace.result).toBe(expected);
    }
  });

  it('says so when the answer is the total, never checked', () => {
    const { trace } = traceShip(createShip([5, 1, 1], 1));
    expect(trace.result).toBe(7);
    expect(keys(trace).at(-1)).toBe('mbs.cap.done-unchecked');
  });

  it('refuses weights with more candidates than fit', () => {
    const { trace } = traceShip(createShip([9, 9, 9], 2));
    expect(keys(trace)).toEqual(['mbs.cap.too-many']);
    expect(trace.steps[0]!.scene.meta?.container).toBe('error');
  });
});
