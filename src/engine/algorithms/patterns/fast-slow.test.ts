import { describe, it, expect } from 'vitest';

import type { Scene, SceneElement, Trace } from '../../core/types';
import { nodeById, NULL_ID } from '../../structures/linked-list';
import { createLoopList, traceFastSlow, type FastSlowOperation } from './fast-slow';

type Pointer = Extract<SceneElement, { kind: 'pointer' }>;

const lines = (trace: Trace) => trace.steps.flatMap((step) => step.codeLine ?? []);
const keys = (trace: Trace) =>
  trace.steps.map((step) => ('key' in step.caption ? step.caption.key : step.caption.text));
/** Where a pointer is in a scene, as the node's value (or null). */
const at = (scene: Scene, label: string, list = createLoopList()) => {
  const pointer = scene.elements.find(
    (e): e is Pointer => e.kind === 'pointer' && e.label === label,
  );
  if (!pointer) return undefined;
  if (pointer.target === NULL_ID) return 'null';
  const cell = scene.elements.find((e) => e.kind === 'cell' && e.id === pointer.target);
  return cell?.kind === 'cell' ? cell.value : nodeById(list, pointer.target)?.value;
};
const run = (values: string, operation: FastSlowOperation, loopTo?: number) => {
  const model = createLoopList(values.split(' ').filter(Boolean), loopTo);
  const { trace } = traceFastSlow(model, operation);
  const result = trace.result as string | null | boolean | undefined;
  const value = typeof result === 'string' ? nodeById(model, result)?.value : result;
  return { trace, value };
};

describe('fast and slow pointers: middle of a list', () => {
  it('stops slow on the middle of an odd list, with fast on the last node', () => {
    const { trace, value } = run('1 2 3 4 5', { type: 'middle' });
    expect(value).toBe('3');
    expect(lines(trace)).toEqual(['mid-start', 'mid-move', 'mid-move', 'mid-done']);
    const done = trace.steps.at(-1)!.scene;
    expect(at(done, 'slow')).toBe('3');
    expect(at(done, 'fast')).toBe('5');
    expect(keys(trace).at(-1)).toBe('fast.middle.odd');
  });

  it('stops on the second middle of an even list, with fast off the end', () => {
    const { trace, value } = run('1 2 3 4 5 6', { type: 'middle' });
    expect(value).toBe('4');
    expect(at(trace.steps.at(-1)!.scene, 'fast')).toBe('null');
    expect(keys(trace)).toContain('fast.move-off');
    expect(keys(trace).at(-1)).toBe('fast.middle.even');
  });

  it('handles one node and an empty list', () => {
    expect(run('7', { type: 'middle' }).value).toBe('7');
    expect(keys(run('', { type: 'middle' }).trace)).toEqual(['fast.empty']);
  });

  it('refuses a list with a cycle, which has no middle', () => {
    expect(keys(run('1 2 3', { type: 'middle' }, 1).trace)).toEqual(['fast.middle.cycle']);
  });
});

describe('fast and slow pointers: detect a cycle', () => {
  it('meets inside the loop when there is one', () => {
    const { trace, value } = run('1 2 3 4 5 6', { type: 'hasCycle' }, 2);
    expect(value).toBe(true);
    expect(lines(trace).at(-1)).toBe('cycle-meet');
    const met = trace.steps.at(-1)!.scene;
    expect(at(met, 'slow')).toBe(at(met, 'fast'));
  });

  it('reaches the end when there is none', () => {
    const { trace, value } = run('1 2 3 4 5', { type: 'hasCycle' });
    expect(value).toBe(false);
    expect(lines(trace).at(-1)).toBe('cycle-none');
  });

  it('finds a node looping to itself, and a whole list looping to the head', () => {
    expect(run('1 2 3', { type: 'hasCycle' }, 2).value).toBe(true);
    expect(run('1 2 3 4', { type: 'hasCycle' }, 0).value).toBe(true);
    expect(run('1', { type: 'hasCycle' }, 0).value).toBe(true);
  });

  it('uses O(1) extra space and O(n) time: the meeting comes within a few laps', () => {
    const values = Array.from({ length: 12 }, (_, i) => String(i)).join(' ');
    const { trace } = run(values, { type: 'hasCycle' }, 5);
    expect(lines(trace).filter((line) => line === 'cycle-move').length).toBeLessThanOrEqual(12);
  });
});

describe('fast and slow pointers: where the cycle starts', () => {
  it('meets again at the start after slow goes back to the head', () => {
    const { trace, value } = run('1 2 3 4 5 6 7', { type: 'cycleStart' }, 2);
    expect(value).toBe('3');
    expect(lines(trace)).toContain('find-meet');
    expect(lines(trace)).toContain('find-reset');
    expect(lines(trace).at(-1)).toBe('find-found');
    const reset = trace.steps[lines(trace).indexOf('find-reset')]!.scene;
    expect(at(reset, 'slow')).toBe('1');
  });

  it('finds the head when the whole list loops', () => {
    expect(run('1 2 3 4 5', { type: 'cycleStart' }, 0).value).toBe('1');
  });

  it('finds every possible start in a longer list', () => {
    const values = '10 11 12 13 14 15 16 17';
    for (let loop = 0; loop < 8; loop++) {
      expect(run(values, { type: 'cycleStart' }, loop).value).toBe(String(10 + loop));
    }
  });

  it('says so when there is no cycle', () => {
    const { trace, value } = run('1 2 3', { type: 'cycleStart' });
    expect(value).toBeNull();
    expect(lines(trace).at(-1)).toBe('find-none');
  });
});

describe('fast and slow pointers: the list', () => {
  it('draws the loop and describes it', () => {
    const model = createLoopList(['1', '2', '3'], 1);
    const { trace } = traceFastSlow(model, { type: 'hasCycle' });
    expect(trace.steps[0]!.scene.meta?.loopTo).toBe('2');
    expect(trace.steps[0]!.a11y).toContain('then back to 2');
  });

  it('explains a loop index past the end in one step', () => {
    const { trace } = traceFastSlow(createLoopList(['1', '2']), { type: 'badLoop', loop: 5 });
    expect(keys(trace)).toEqual(['fast.loop-bad']);
  });
});
