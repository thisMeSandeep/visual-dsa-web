import { describe, it, expect } from 'vitest';
import { config } from '@/config';

import type { SceneElement, Step } from '../../core/types';
import {
  createKnapsack,
  createLcs,
  createStairs,
  naiveCalls,
  STAIRS_ROWS,
  traceKnapsack,
  traceLcs,
  traceStairs,
  type DpModel,
} from './index';

type Cell = Extract<SceneElement, { kind: 'cell' }>;
type Edge = Extract<SceneElement, { kind: 'edge' }>;

const row = (model: DpModel, r: number) => model.cells[r]!.join(' ');
const lines = (steps: readonly Step[], line: string) =>
  steps.filter((step) => step.codeLine === line).length;
const cellsIn = (step: Step, state: string) =>
  step.scene.elements.filter((e): e is Cell => e.kind === 'cell' && e.state === state);
const arrows = (step: Step) => step.scene.elements.filter((e): e is Edge => e.kind === 'edge');

/** Whether `word` can be read, in order, from the letters of `text`. */
const isSubsequence = (word: string, text: string) => {
  let at = 0;
  for (const letter of text) if (letter === word[at]) at++;
  return at === word.length;
};

describe('climbing stairs', () => {
  it('counts plain recursion’s calls, the same small problems again and again', () => {
    const { model, trace } = traceStairs(createStairs(5), { type: 'naive' });
    expect(trace.result).toBe(8);
    expect(row(model, STAIRS_ROWS.times)).toBe('3 5 3 2 1 1');
    expect(trace.steps.length - 1).toBe(naiveCalls(5));
    expect(naiveCalls(5)).toBe(15);
    expect(trace.steps.at(-1)!.caption).toMatchObject({ params: { most: 1, times: '5 times' } });
  });

  it('works each answer out once with a memo, reading it back after', () => {
    const { model, trace } = traceStairs(createStairs(5), { type: 'memo' });
    expect(trace.result).toBe(8);
    expect(row(model, STAIRS_ROWS.ways)).toBe('1 1 2 3 5 8');
    expect(row(model, STAIRS_ROWS.times)).toBe('1 1 1 1 1 1');
    expect(lines(trace.steps, 'memo-hit')).toBe(3);
    expect(model.filled).toBe(true);
    // A ? marks ways(5) while the calls below it run.
    expect(trace.steps[1]!.scene.elements.find((e) => e.id === 'cell-0-5')).toMatchObject({
      value: '?',
    });
  });

  it('fills the table from the left, each cell from the two before it', () => {
    const { model, trace } = traceStairs(createStairs(6), { type: 'tabulate' });
    expect(row(model, STAIRS_ROWS.ways)).toBe('1 1 2 3 5 8 13');
    expect(lines(trace.steps, 'table-fill')).toBe(5);
    const fill = trace.steps.find((step) => step.codeLine === 'table-fill')!;
    expect(arrows(fill).map((edge) => edge.from)).toEqual(['cell-0-1', 'cell-0-0']);
    expect(cellsIn(fill, 'visited')).toHaveLength(2);
    expect(trace.steps.at(-1)!.scene.meta).toMatchObject({ answer: '13' });
  });

  it('starts a fresh table for a new n, and refuses one out of range', () => {
    const { model } = traceStairs(createStairs(5), { type: 'setN', n: 3 });
    expect(model.cells[0]).toHaveLength(4);
    expect(() => createStairs(0)).toThrow(RangeError);
    expect(() => createStairs(config.dynamicProgramming.stairs.maxN + 1)).toThrow(RangeError);
  });

  it('stays within the step limit at the largest n', () => {
    const { trace } = traceStairs(createStairs(config.dynamicProgramming.stairs.maxN), {
      type: 'naive',
    });
    expect(trace.error).toBeUndefined();
  });
});

describe('0/1 knapsack', () => {
  const ITEMS = [
    { weight: 1, value: 1 },
    { weight: 3, value: 4 },
    { weight: 4, value: 5 },
    { weight: 5, value: 7 },
  ];

  it('fills the table to the best value that fits', () => {
    const { model, trace } = traceKnapsack(createKnapsack(ITEMS, 7), { type: 'solve' });
    expect(trace.result).toBe(9);
    expect(row(model, 0)).toBe('0 0 0 0 0 0 0 0');
    expect(row(model, 4)).toBe('0 1 1 4 5 7 8 9');
    expect(lines(trace.steps, 'ks-heavy') + lines(trace.steps, 'ks-best')).toBe(4 * 8);
    const best = trace.steps.find((step) => step.codeLine === 'ks-best')!;
    expect(arrows(best)).toHaveLength(2);
  });

  it('reads the chosen items back from the bottom row up', () => {
    const solved = traceKnapsack(createKnapsack(ITEMS, 7), { type: 'solve' }).model;
    const { trace } = traceKnapsack(solved, { type: 'pick' });
    expect(trace.result).toEqual(['B', 'C']);
    expect(lines(trace.steps, 'ks-took')).toBe(2);
    expect(lines(trace.steps, 'ks-not')).toBe(2);
    expect(trace.steps.at(-1)!.caption).toMatchObject({ params: { weight: 7, value: 9 } });
  });

  it('refuses to read back before the table is filled', () => {
    const { trace } = traceKnapsack(createKnapsack(ITEMS, 7), { type: 'pick' });
    expect(trace.error?.code).toBe('dp.not-filled');
  });

  it('keeps the items for a new capacity, and checks its input', () => {
    const { model } = traceKnapsack(createKnapsack(ITEMS, 7), { type: 'setCapacity', capacity: 4 });
    expect(model.items.map((item) => item.name)).toEqual(['A', 'B', 'C', 'D']);
    expect(model.cells[0]).toHaveLength(5);
    expect(() => createKnapsack([], 4)).toThrow(RangeError);
    expect(() => createKnapsack([{ weight: 0, value: 1 }], 4)).toThrow(RangeError);
    expect(() => createKnapsack(ITEMS, config.dynamicProgramming.knapsack.maxCapacity + 1)).toThrow(
      RangeError,
    );
  });

  it('leaves the bag empty when nothing fits', () => {
    const solved = traceKnapsack(createKnapsack([{ weight: 5, value: 9 }], 2), { type: 'solve' });
    const { trace } = traceKnapsack(solved.model, { type: 'pick' });
    expect(trace.result).toEqual([]);
    expect(trace.steps.at(-1)!.caption).toEqual({ key: 'dp.ks.picked.none' });
  });
});

describe('longest common subsequence', () => {
  it('fills the table to the length of the answer', () => {
    const { model, trace } = traceLcs(createLcs('ABCBDAB', 'BDCABA'), { type: 'solve' });
    expect(trace.result).toBe(4);
    expect(row(model, 0)).toBe('0 0 0 0 0 0 0');
    expect(lines(trace.steps, 'lcs-match') + lines(trace.steps, 'lcs-differ')).toBe(7 * 6);
    const match = trace.steps.find((step) => step.codeLine === 'lcs-match')!;
    expect(arrows(match)).toHaveLength(1);
  });

  it('reads back a common subsequence of that length', () => {
    const solved = traceLcs(createLcs('ABCBDAB', 'BDCABA'), { type: 'solve' }).model;
    const { trace } = traceLcs(solved, { type: 'read' });
    const word = String(trace.result);
    expect(word).toHaveLength(4);
    expect(isSubsequence(word, 'ABCBDAB')).toBe(true);
    expect(isSubsequence(word, 'BDCABA')).toBe(true);
    expect(cellsIn(trace.steps.at(-1)!, 'found')).toHaveLength(4);
  });

  it('solves new words when given, read in capitals', () => {
    const { model, trace } = traceLcs(createLcs('A', 'B'), {
      type: 'solve',
      a: 'stone',
      b: 'longest',
    });
    expect(model.a).toBe('STONE');
    expect(trace.result).toBe(3);
  });

  it('says so when the words share nothing, and refuses bad words', () => {
    const solved = traceLcs(createLcs('ABC', 'XYZ'), { type: 'solve' }).model;
    expect(traceLcs(solved, { type: 'read' }).trace.steps.at(-1)!.caption).toMatchObject({
      key: 'dp.lcs.word.none',
    });
    expect(() => createLcs('AB1', 'X')).toThrow(RangeError);
    expect(() => createLcs('A'.repeat(config.dynamicProgramming.lcs.maxLength + 1), 'X')).toThrow(
      RangeError,
    );
  });
});
