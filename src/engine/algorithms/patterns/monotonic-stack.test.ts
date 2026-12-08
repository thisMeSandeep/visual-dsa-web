import { describe, it, expect } from 'vitest';

import type { Scene, SceneElement, Trace } from '../../core/types';
import { createStackArray, traceMono, type MonoOperation } from './monotonic-stack';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const lines = (trace: Trace) => trace.steps.flatMap((step) => step.codeLine ?? []);
const keys = (trace: Trace) =>
  trace.steps.map((step) => ('key' in step.caption ? step.caption.key : step.caption.text));
/** A row's cells as [slot index, value, state], in slot order. */
const row = (scene: Scene, label: string) =>
  scene.elements
    .filter((e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === label)
    .map((cell) => [cell.slot.type === 'row' ? cell.slot.index : -1, cell.value, cell.state])
    .sort((a, b) => Number(a[0]) - Number(b[0]));
/** The values on the stack (not the ones leaving it), bottom first. */
const stackOf = (scene: Scene) =>
  row(scene, 'stack')
    .filter(([, , state]) => state !== 'dimmed')
    .map(([, value]) => value);
const run = (values: string[], operation: MonoOperation) =>
  traceMono(createStackArray(values), operation).trace;
const numbers = (text: string) => text.split(' ');

describe('monotonic stack: next greater element', () => {
  it('answers each number with the first bigger one to its right, or –', () => {
    const trace = run(numbers('2 7 3 5 4 6 8'), { type: 'nextGreater' });
    expect(trace.result).toEqual(['7', '8', '5', '6', '6', '8', '–']);
    const last = trace.steps.at(-1)!.scene;
    expect(row(last, 'next greater').map(([, value]) => value)).toEqual([
      '7',
      '8',
      '5',
      '6',
      '6',
      '8',
      '–',
    ]);
  });

  it('keeps the stack getting smaller from bottom to top', () => {
    const trace = run(numbers('5 3 1 4'), { type: 'nextGreater' });
    for (const step of trace.steps) {
      const stack = stackOf(step.scene).map(Number);
      expect(stack).toEqual([...stack].sort((a, b) => b - a));
    }
    // 4 pops 1 and then 3, but not 5.
    expect(lines(trace)).toEqual([
      'next-start',
      'next-push',
      'next-push',
      'next-push',
      'next-pop',
      'next-pop',
      'next-push',
      'next-done',
    ]);
  });

  it('pushes and pops each index at most once: O(n)', () => {
    const values = numbers('9 1 8 2 7 3 6 4 5');
    const trace = run(values, { type: 'nextGreater' });
    const pushes = lines(trace).filter((line) => line === 'next-push').length;
    const pops = lines(trace).filter((line) => line === 'next-pop').length;
    expect(pushes).toBe(values.length);
    expect(pops).toBeLessThanOrEqual(values.length);
  });

  it('puts each answer under its own number as it is found', () => {
    const trace = run(numbers('5 3 1 4'), { type: 'nextGreater' });
    const firstPop = trace.steps[lines(trace).indexOf('next-pop')]!.scene;
    expect(row(firstPop, 'next greater')).toEqual([[2, '4', 'new']]);
  });

  it('shows each stack cell’s index under its value', () => {
    const trace = run(numbers('5 3'), { type: 'nextGreater' });
    const cells = trace.steps
      .at(-2)!
      .scene.elements.filter(
        (e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === 'stack',
      );
    expect(cells.map((cell) => cell.detail)).toEqual(['i=0', 'i=1']);
  });

  it('answers – for everything when the numbers only fall', () => {
    expect(run(numbers('9 7 5'), { type: 'nextGreater' }).result).toEqual(['–', '–', '–']);
  });

  it('treats an equal number as not bigger', () => {
    expect(run(numbers('4 4 5'), { type: 'nextGreater' }).result).toEqual(['5', '5', '–']);
  });
});

describe('monotonic stack: days until warmer', () => {
  it('answers with how many days later the warmer day comes, or 0', () => {
    const trace = run(numbers('73 74 75 71 69 72 76 73'), { type: 'warmer' });
    expect(trace.result).toEqual([1, 1, 4, 2, 1, 1, 0, 0]);
    expect(keys(trace).at(-1)).toBe('mono.warm.done');
  });

  it('says one day is left waiting when only one is', () => {
    expect(keys(run(numbers('1 2'), { type: 'warmer' })).at(-1)).toBe('mono.warm.done-one');
  });
});

describe('monotonic stack: largest rectangle in a histogram', () => {
  it('finds 10 in 2 1 5 6 2 3: height 5, width 2', () => {
    const trace = run(numbers('2 1 5 6 2 3'), { type: 'largestRectangle' });
    expect(trace.result).toBe(10);
    const done = trace.steps.at(-1)!;
    expect(done.caption).toMatchObject({
      key: 'mono.rect.done',
      params: { best: 10, from: 2, to: 3, width: 2, height: 5 },
    });
    expect(done.scene.meta?.best).toBe(10);
  });

  it('pops what is left with a height of 0 past the end', () => {
    const trace = run(numbers('1 2 3'), { type: 'largestRectangle' });
    expect(trace.result).toBe(4);
    const end = lines(trace).indexOf('rect-end');
    expect(end).toBeGreaterThan(0);
    expect(lines(trace).slice(end + 1, end + 4)).toEqual(['rect-pop', 'rect-pop', 'rect-pop']);
  });

  it('keeps the stack rising from bottom to top', () => {
    const trace = run(numbers('3 1 3 2 2'), { type: 'largestRectangle' });
    for (const step of trace.steps) {
      const stack = stackOf(step.scene).map(Number);
      expect(stack).toEqual([...stack].sort((a, b) => a - b));
    }
    expect(trace.result).toBe(6);
  });

  it('says when the best rectangle is one bar on its own', () => {
    const trace = run(numbers('1 9 1'), { type: 'largestRectangle' });
    expect(trace.result).toBe(9);
    expect(keys(trace).at(-1)).toBe('mono.rect.done-one');
    expect(keys(trace)).toContain('mono.rect.pop-best-one');
  });

  it('handles all-equal bars and all zeros', () => {
    expect(run(numbers('4 4 4'), { type: 'largestRectangle' }).result).toBe(12);
    const zeros = run(numbers('0 0'), { type: 'largestRectangle' });
    expect(zeros.result).toBe(0);
    expect(keys(zeros).at(-1)).toBe('mono.rect.done-zero');
  });
});
