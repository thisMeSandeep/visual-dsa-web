import { describe, it, expect } from 'vitest';

import type { Scene, SceneElement, Trace } from '../../core/types';
import { isHeap } from './model';
import {
  createMergeLists,
  createTopK,
  describeTopK,
  HEAP_ROW,
  INPUT_ROW,
  OUTPUT_ROW,
  traceMergeLists,
  traceTopK,
  type TopKMode,
} from './top-k';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const numbers = (text: string) => (text === '' ? [] : text.split(' '));
const lines = (trace: Trace) => trace.steps.flatMap((step) => step.codeLine ?? []);
const keys = (trace: Trace) =>
  trace.steps.map((step) => ('key' in step.caption ? step.caption.key : step.caption.text));
const last = (trace: Trace) => trace.steps.at(-1)!.scene;
/** A row's (or a table row's) cells, as [slot, value, state]. */
const row = (scene: Scene, label: string) =>
  scene.elements
    .filter((e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === label)
    .map((cell) => [cell.slot.type === 'row' ? cell.slot.index : -1, cell.value, cell.state]);
const nodes = (scene: Scene) =>
  scene.elements.filter((e): e is Cell => e.kind === 'cell' && e.slot.type === 'tree-node');
const run = (values: string, k: number, mode: TopKMode) =>
  traceTopK(createTopK(numbers(values), k), mode);

/** The answer the slow way: sort everything, largest first. */
const largestFirst = (values: string) =>
  numbers(values)
    .map(Number)
    .sort((a, b) => b - a);

describe('top k: the k largest', () => {
  it('keeps the k largest in a min-heap, their smallest at the root', () => {
    const { trace, model } = run('5 2 8 1 9 3', 3, 'largest');
    const kept = model.heap.items.map((item) => Number(item.value)).sort((a, b) => b - a);
    expect(kept).toEqual([9, 8, 5]);
    expect(isHeap(model.heap)).toBe(true);
    expect(model.heap.items[0]!.value).toBe('5');
    expect(trace.result).toBe('9, 8, 5');
  });

  it('pushes while there is room, then replaces the root or skips', () => {
    // 5 2 8 fill the heap; 1 loses to the root 2; 9 beats 2; 3 loses to 5.
    const { trace } = run('5 2 8 1 9 3', 3, 'largest');
    expect(lines(trace).filter((line) => line !== 'k-push' && line !== 'k-replace')).toEqual([
      'k-init',
      'k-compare',
      'k-compare',
      'k-compare',
      'k-done',
    ]);
    expect(keys(trace)).toContain('topk.skip');
    expect(keys(trace)).toContain('topk.beats');
  });

  it('agrees with sorting, for every k', () => {
    const values = '12 3 45 7 7 30 2 18 9 41';
    for (let k = 1; k <= 10; k++) {
      const { model } = run(values, k, 'largest');
      const kept = model.heap.items.map((item) => Number(item.value)).sort((a, b) => b - a);
      expect(kept).toEqual(largestFirst(values).slice(0, k));
      expect(isHeap(model.heap)).toBe(true);
    }
  });

  it('keeps every number when there are fewer than k', () => {
    const { trace, model } = run('4 1', 3, 'largest');
    expect(model.heap.items).toHaveLength(2);
    expect(keys(trace).at(-1)).toBe('topk.largest.few');
  });

  it('says so for no numbers', () => {
    expect(keys(run('', 3, 'largest').trace)).toEqual(['topk.empty']);
  });

  it('marks the number being looked at, and the ones already looked at', () => {
    const { trace } = run('5 2 8 1', 2, 'largest');
    const skip = trace.steps[keys(trace).indexOf('topk.skip')]!.scene;
    expect(row(skip, INPUT_ROW).map(([, , state]) => state)).toEqual([
      'visited',
      'visited',
      'visited',
      'active',
    ]);
  });

  it('keeps room for the whole heap and every number from the first step', () => {
    const { trace } = run('5 2 8 1 9 3', 3, 'largest');
    for (const step of trace.steps) {
      expect(step.scene.meta).toMatchObject({ rowRoom: 6, treeRoom: 3, k: 3 });
      expect(step.scene.meta?.rows).toBe(`${HEAP_ROW}|${INPUT_ROW}`);
    }
  });
});

describe('top k: the k-th largest', () => {
  it('is the root once every number has been looked at', () => {
    const { trace } = run('3 2 1 5 6 4', 2, 'kth');
    expect(trace.result).toBe('5');
    expect(lines(trace).at(-1)).toBe('k-kth');
    expect(nodes(last(trace)).find((node) => node.state === 'found')?.value).toBe('5');
  });

  it('agrees with sorting', () => {
    const values = '12 3 45 7 7 30 2 18 9 41';
    for (let k = 1; k <= 10; k++) {
      expect(run(values, k, 'kth').trace.result).toBe(String(largestFirst(values)[k - 1]));
    }
  });

  it('has no answer with fewer than k numbers', () => {
    const { trace } = run('4 1', 3, 'kth');
    expect(trace.result).toBeUndefined();
    expect(keys(trace).at(-1)).toBe('topk.kth.none');
  });

  it('works with every number the same', () => {
    expect(run('5 5 5 5', 2, 'kth').trace.result).toBe('5');
  });
});

describe('top k: the k most frequent', () => {
  it('counts each number, then keeps the k highest counts', () => {
    const { trace, model } = run('4 1 4 2 1 4 3 1 4', 2, 'frequent');
    expect(model.counts).toEqual([
      { value: '4', count: 4 },
      { value: '1', count: 3 },
      { value: '2', count: 1 },
      { value: '3', count: 1 },
    ]);
    expect(trace.result).toBe('4, 1');
    expect(model.heap.items.map((item) => [item.value, item.detail])).toEqual([
      ['1', '×3'],
      ['4', '×4'],
    ]);
    expect(isHeap(model.heap)).toBe(true);
  });

  it('counts first, then works the heap', () => {
    const { trace } = run('4 1 4 2 1 4 3 1 4', 2, 'frequent');
    const order = lines(trace);
    expect(order.lastIndexOf('f-count')).toBeLessThan(order.indexOf('f-heap'));
    expect(order.filter((line) => line === 'f-count')).toHaveLength(9);
    expect(order.at(-1)).toBe('f-done');
  });

  it('sifts by count, not by value', () => {
    // 9 is seen most, so it has to sink below 1 and 2 when the heap is built.
    const { trace } = run('9 9 9 1 2', 3, 'frequent');
    expect(keys(trace)).toContain('topk.up.count');
    expect(last(trace).elements).toContainEqual(
      expect.objectContaining({ kind: 'cell', value: '9', detail: '×3' }),
    );
  });

  it('draws the counts as a table beside the tree, with room for every number', () => {
    const { trace } = run('4 1 4 2', 2, 'frequent');
    const first = trace.steps[0]!.scene;
    expect(first.meta).toMatchObject({ tableRoom: 3, tableSide: 'right', columns: 'count' });
    expect(last(trace).meta?.table).toBe('4|1|2');
    expect(row(last(trace), '4')).toEqual([[0, '2', 'found']]);
  });

  it('returns them all when there are no more than k', () => {
    const { trace } = run('7 7 7', 2, 'frequent');
    expect(trace.result).toBe('7');
    expect(keys(trace).at(-1)).toBe('topk.freq.few');
  });
});

describe('top k: merge k sorted lists', () => {
  const lists = (...texts: string[]) => createMergeLists(texts.map(numbers));

  it('merges the lists in order', () => {
    const { trace } = traceMergeLists(lists('1 5 9', '2 3 8', '4 6'));
    expect(trace.result).toBe('1, 2, 3, 4, 5, 6, 8, 9');
    expect(row(last(trace), OUTPUT_ROW).map(([, , state]) => state)).toEqual(
      Array(8).fill('found'),
    );
  });

  it('never holds more than one item per list', () => {
    const { trace } = traceMergeLists(lists('1 5 9', '2 3 8', '4 6'));
    for (const step of trace.steps) expect(nodes(step.scene).length).toBeLessThanOrEqual(3);
  });

  it('labels each heap item with the list it came from', () => {
    const { trace } = traceMergeLists(lists('1 5', '2'));
    const start = trace.steps[lines(trace).lastIndexOf('m-push')]!.scene;
    expect(nodes(start).map((node) => [node.value, node.detail])).toEqual([
      ['1', 'L1'],
      ['2', 'L2'],
    ]);
  });

  it('dims what reached the output and shows what is in the heap', () => {
    const { trace } = traceMergeLists(lists('1 5 9', '2 3 8'));
    const take = trace.steps[lines(trace).indexOf('m-take')]!.scene;
    expect(row(take, 'L1').map(([, , state]) => state)).toEqual(['dimmed', 'default', 'default']);
    expect(row(take, 'L2').map(([, , state]) => state)).toEqual(['visited', 'default', 'default']);
    expect(row(take, OUTPUT_ROW)).toEqual([[0, '1', 'new']]);
  });

  it('moves the last item up when a list runs out', () => {
    const { trace } = traceMergeLists(lists('1', '2 3', '4'));
    expect(keys(trace)).toContain('topk.merge.used-up');
    expect(keys(trace)).toContain('topk.merge.last');
    expect(trace.result).toBe('1, 2, 3, 4');
  });

  it('skips an empty list, and says so when there is nothing at all', () => {
    expect(traceMergeLists(lists('1 3', '', '2')).trace.result).toBe('1, 2, 3');
    expect(keys(traceMergeLists(lists('', '')).trace)).toEqual(['topk.merge.empty']);
  });

  it('refuses unsorted lists, too many lists and too many items', () => {
    expect(() => lists('3 1')).toThrow(RangeError);
    expect(() => lists('1', '2', '3', '4', '5')).toThrow(RangeError);
    expect(() => lists('1 2 3 4 5', '1 2 3 4 5', '1 2 3')).toThrow(RangeError);
  });
});

describe('top k: describing a scene', () => {
  it('reads out the heap, the number being looked at and the counts', () => {
    const { trace } = run('4 1 4', 2, 'frequent');
    const counting = trace.steps[2]!;
    expect(counting.a11y).toBe('Empty min-heap, k = 2. Looking at 1. Counts: 4 ×1, 1 ×1.');
    expect(describeTopK(last(trace))).toBe(
      'Min-heap of 2, k = 2: 1 ×1, 4 ×2. Root 1. Counts: 4 ×2, 1 ×1.',
    );
  });

  it('reads out what has been merged', () => {
    const { trace } = traceMergeLists(createMergeLists([['1'], ['2']]));
    expect(trace.steps.at(-1)!.a11y).toBe('Empty min-heap. Merged: 1, 2.');
  });
});

describe('top k: limits', () => {
  it('refuses a k below 1 or numbers that aren’t numbers', () => {
    expect(() => createTopK(['1'], 0)).toThrow(RangeError);
    expect(() => createTopK(['x'], 1)).toThrow(RangeError);
  });
});
