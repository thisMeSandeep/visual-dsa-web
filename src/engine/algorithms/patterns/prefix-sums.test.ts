import { describe, it, expect } from 'vitest';

import type { Scene, SceneElement, Trace } from '../../core/types';
import { createPrefixArray, tracePrefix, type PrefixOperation } from './prefix-sums';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const lines = (trace: Trace) => trace.steps.flatMap((step) => step.codeLine ?? []);
const keys = (trace: Trace) =>
  trace.steps.map((step) => ('key' in step.caption ? step.caption.key : step.caption.text));
/** The cells of a labelled row or table key, in index order. */
const cellsOf = (scene: Scene, row: string) =>
  scene.elements
    .filter((e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === row)
    .sort((a, b) =>
      a.slot.type === 'row' && b.slot.type === 'row' ? a.slot.index - b.slot.index : 0,
    );
const prefixRow = (scene: Scene) => cellsOf(scene, 'prefix').map((cell) => cell.value);
const prefixStates = (scene: Scene) => cellsOf(scene, 'prefix').map((cell) => cell.state);
/** The counts table as total → times seen. */
const seen = (scene: Scene) =>
  Object.fromEntries(
    String(scene.meta?.table ?? '')
      .split('|')
      .filter(Boolean)
      .map((key) => [key, cellsOf(scene, key)[0]!.value]),
  );
const run = (values: string[], operation: PrefixOperation) =>
  tracePrefix(createPrefixArray(values), operation).trace;

describe('prefix sums: build', () => {
  it('starts with 0 and adds one number per step', () => {
    const trace = run(['3', '1', '4', '2'], { type: 'build' });
    expect(trace.result).toEqual([0, 3, 4, 8, 10]);
    expect(lines(trace)).toEqual([
      'build-start',
      'build-add',
      'build-add',
      'build-add',
      'build-add',
      'build-done',
    ]);
    expect(prefixRow(trace.steps[0]!.scene)).toEqual(['0']);
    expect(prefixRow(trace.steps.at(-1)!.scene)).toEqual(['0', '3', '4', '8', '10']);
  });

  it('keeps room for all n + 1 cells and numbers them, so the row never grows', () => {
    const trace = run(['3', '1', '4'], { type: 'build' });
    for (const step of trace.steps) {
      expect(step.scene.meta).toMatchObject({ rowRoom: 4, rows: 'prefix', indexed: 'prefix' });
    }
  });

  it('handles negative numbers', () => {
    expect(run(['5', '-3', '-2'], { type: 'build' }).result).toEqual([0, 5, 2, 0]);
  });

  it('says so when there is nothing to add', () => {
    expect(keys(run([], { type: 'build' }))).toEqual(['prefix.empty']);
  });
});

describe('prefix sums: range sum', () => {
  const values = ['3', '1', '4', '2', '5'];

  it('answers with prefix[r + 1] − prefix[l], reading just two cells', () => {
    const trace = run(values, { type: 'rangeSum', l: 1, r: 3 });
    expect(trace.result).toBe(7);
    expect(lines(trace)).toEqual(['range-start', 'range-look', 'range-answer']);
    expect(trace.steps.at(-1)!.counters.reads).toBe(2);
    const look = prefixStates(trace.steps[1]!.scene);
    expect(look[1]).toBe('active');
    expect(look[4]).toBe('active');
  });

  it('includes both ends, and works on the whole array and on one item', () => {
    expect(run(values, { type: 'rangeSum', l: 0, r: 4 }).result).toBe(15);
    expect(run(values, { type: 'rangeSum', l: 2, r: 2 }).result).toBe(4);
  });

  it('rejects a range that is backwards or off the end', () => {
    expect(keys(run(values, { type: 'rangeSum', l: 3, r: 1 }))).toEqual(['prefix.range.bad']);
    expect(run(values, { type: 'rangeSum', l: 0, r: 5 }).result).toBeUndefined();
  });
});

describe('prefix sums: count subarrays that sum to k', () => {
  it('seeds the map with 0 → 1, so a subarray from index 0 counts', () => {
    const trace = run(['2', '1'], { type: 'countK', k: 3 });
    expect(trace.result).toBe(1);
    expect(seen(trace.steps[0]!.scene)).toEqual({ '0': '1' });
  });

  it('counts every subarray, including overlapping ones', () => {
    // 1 1 1 with k = 2: [1 1] twice.
    expect(run(['1', '1', '1'], { type: 'countK', k: 2 }).result).toBe(2);
    // 3 4 7 2 −3 1 4 2 with k = 7: four subarrays.
    expect(run(['3', '4', '7', '2', '-3', '1', '4', '2'], { type: 'countK', k: 7 }).result).toBe(4);
  });

  it('works with negative numbers, where a sliding window fails', () => {
    // 1 −1 1 −1 with k = 0: [1 −1] at 0, [−1 1] at 1, [1 −1] at 2, and the whole array.
    expect(run(['1', '-1', '1', '-1'], { type: 'countK', k: 0 }).result).toBe(4);
  });

  it('looks up, then stores, for each number', () => {
    const trace = run(['1', '2', '3'], { type: 'countK', k: 3 });
    expect(lines(trace)).toEqual([
      'sumk-start',
      'sumk-look',
      'sumk-store',
      'sumk-look',
      'sumk-store',
      'sumk-look',
      'sumk-store',
      'sumk-done',
    ]);
    expect(trace.result).toBe(2);
    expect(seen(trace.steps.at(-1)!.scene)).toEqual({ '0': '1', '1': '1', '3': '1', '6': '1' });
  });

  it('marks where the subarrays ending here start, on the prefix row', () => {
    const trace = run(['1', '2', '3'], { type: 'countK', k: 3 });
    // At index 1 the total is 3 and 3 − 3 = 0 was seen at prefix[0]: the subarray is 1 2.
    const look = trace.steps[3]!.scene;
    expect(prefixStates(look)[0]).toBe('found');
    expect(keys(trace)[3]).toBe('prefix.k.match-one');
  });

  it('counts a total seen twice as two subarrays', () => {
    const trace = run(['0', '0'], { type: 'countK', k: 0 });
    expect(trace.result).toBe(3);
    expect(keys(trace)).toContain('prefix.k.match-many');
  });

  it('ends at 0 when nothing sums to k', () => {
    const trace = run(['2', '4', '6'], { type: 'countK', k: 5 });
    expect(trace.result).toBe(0);
    expect(keys(trace).filter((key) => key === 'prefix.k.miss')).toHaveLength(3);
  });
});
