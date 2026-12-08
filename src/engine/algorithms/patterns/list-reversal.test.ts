import { describe, it, expect } from 'vitest';

import type { Trace } from '../../core/types';
import { createReversalList, traceReversal, type ReversalOperation } from './list-reversal';

const lines = (trace: Trace) => trace.steps.flatMap((step) => step.codeLine ?? []);
const keys = (trace: Trace) =>
  trace.steps.map((step) => ('key' in step.caption ? step.caption.key : step.caption.text));
const run = (values: string, operation: ReversalOperation) => {
  const { trace, model } = traceReversal(createReversalList(values.split(' ')), operation);
  return { trace, model, result: trace.result };
};
/** The values on screen, left to right, at a step. */
const row = (trace: Trace, index: number) =>
  trace.steps
    .at(index)!
    .scene.elements.flatMap((e) => (e.kind === 'cell' ? [e.value] : []))
    .join(' ');

describe('list reversal: reverse a sublist', () => {
  it('reverses the middle part and stitches it back in', () => {
    const { trace, result } = run('1 2 3 4 5', { type: 'reverseBetween', left: 1, right: 3 });
    expect(result).toEqual(['1', '4', '3', '2', '5']);
    expect(lines(trace)).toEqual([
      'between-walk',
      'between-after',
      ...Array.from({ length: 3 }, () => [
        'reverse-save',
        'reverse-flip',
        'reverse-advance',
      ]).flat(),
      'between-stitch',
    ]);
    // The row is redrawn in list order at the end.
    expect(row(trace, -1)).toBe('1 4 3 2 5');
  });

  it('starts prev at the node after the part, so its first node points past it', () => {
    const { trace } = run('1 2 3 4 5', { type: 'reverseBetween', left: 1, right: 3 });
    const flip = trace.steps.find((step) => step.codeLine === 'reverse-flip')!;
    expect(flip.caption).toMatchObject({ key: 'rev.flip.first', params: { cur: '2', prev: '5' } });
    const edge = flip.scene.elements.find((e) => e.kind === 'edge' && e.id === 'next-node-1');
    expect(edge).toMatchObject({ to: 'node-4' });
  });

  it('moves head when the part starts at the head, and ends at null at the tail', () => {
    const { trace, result } = run('1 2 3 4', { type: 'reverseBetween', left: 0, right: 3 });
    expect(result).toEqual(['4', '3', '2', '1']);
    expect(lines(trace)).toContain('between-head');
    expect(keys(trace)).toContain('rev.between.after-end');
    expect(trace.steps.at(-1)!.scene.meta?.head).toBe('4');
  });

  it('leaves one node alone and refuses indices outside the list', () => {
    expect(keys(run('1 2 3', { type: 'reverseBetween', left: 1, right: 1 }).trace)).toEqual([
      'rev.between.one',
    ]);
    const bad = run('1 2 3', { type: 'reverseBetween', left: 1, right: 5 });
    expect(keys(bad.trace)).toEqual(['rev.range-bad']);
    expect(bad.trace.steps[0]!.scene.meta?.container).toBe('error');
    expect(keys(run('1 2 3', { type: 'reverseBetween', left: 2, right: 1 }).trace)).toEqual([
      'rev.range-bad',
    ]);
  });
});

describe('list reversal: reverse in groups of k', () => {
  it('reverses each group of k', () => {
    const { result } = run('1 2 3 4 5 6', { type: 'reverseGroups', k: 2 });
    expect(result).toEqual(['2', '1', '4', '3', '6', '5']);
  });

  it('leaves fewer than k nodes at the end as they are', () => {
    const { trace, result } = run('1 2 3 4 5 6 7 8', { type: 'reverseGroups', k: 3 });
    expect(result).toEqual(['3', '2', '1', '6', '5', '4', '7', '8']);
    expect(keys(trace).at(-1)).toBe('rev.groups.done');
    // The first group moves head; later ones hang off the group before.
    expect(lines(trace).filter((line) => line === 'groups-head')).toHaveLength(1);
    expect(lines(trace).filter((line) => line === 'groups-stitch')).toHaveLength(1);
  });

  it('shows one step per flip, and keeps k on every step for the slider', () => {
    const { trace } = run('1 2 3 4', { type: 'reverseGroups', k: 2 });
    expect(lines(trace)).not.toContain('reverse-save');
    expect(lines(trace).filter((line) => line === 'reverse-flip')).toHaveLength(4);
    for (const step of trace.steps) expect(step.scene.meta?.k).toBe(2);
    expect(keys(trace).at(-1)).toBe('rev.groups.done-none');
  });

  it('reverses nothing when k is more than the length, and the whole list when equal', () => {
    expect(run('1 2 3', { type: 'reverseGroups', k: 4 }).result).toEqual(['1', '2', '3']);
    expect(run('1 2 3', { type: 'reverseGroups', k: 3 }).result).toEqual(['3', '2', '1']);
    expect(keys(run('1 2', { type: 'reverseGroups', k: 1 }).trace)).toEqual(['rev.groups.one']);
  });
});

describe('list reversal: palindrome list', () => {
  it('finds an odd palindrome, meeting at the middle node', () => {
    const { trace, result } = run('1 2 3 2 1', { type: 'palindrome' });
    expect(result).toBe(true);
    expect(keys(trace)).toContain('rev.pal.meet');
    expect(lines(trace).at(-1)).toBe('pal-true');
  });

  it('finds an even palindrome', () => {
    const { trace, result } = run('4 7 7 4', { type: 'palindrome' });
    expect(result).toBe(true);
    expect(keys(trace)).not.toContain('rev.pal.meet');
  });

  it('stops at the first pair that differs', () => {
    const { trace, result } = run('1 2 3 4 1', { type: 'palindrome' });
    expect(result).toBe(false);
    expect(trace.steps.at(-1)!.caption).toMatchObject({
      key: 'rev.pal.differ',
      params: { left: '2', right: '4' },
    });
  });

  it('reverses only the second half, in O(1) extra space', () => {
    const { trace } = run('1 2 3 3 2 1', { type: 'palindrome' });
    expect(lines(trace).filter((line) => line === 'reverse-flip')).toHaveLength(3);
  });

  it('calls one node a palindrome', () => {
    expect(run('5', { type: 'palindrome' }).result).toBe(true);
  });
});
