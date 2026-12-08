import { describe, it, expect } from 'vitest';

import type { Scene, SceneElement, Trace } from '../../core/types';
import { createHashMapArray, lettersOf, traceHashMap, type HashMapOperation } from './hash-map';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const lines = (trace: Trace) => trace.steps.flatMap((step) => step.codeLine ?? []);
const keys = (trace: Trace) =>
  trace.steps.map((step) => ('key' in step.caption ? step.caption.key : step.caption.text));
/** The map table as key → [value, state], in its drawn order. */
const table = (scene: Scene) => {
  const order = String(scene.meta?.table ?? '')
    .split('|')
    .filter(Boolean);
  const cells = scene.elements.filter(
    (e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && order.includes(e.slot.row),
  );
  return Object.fromEntries(
    order.map((key) => {
      const cell = cells.find((c) => c.slot.type === 'row' && c.slot.row === key)!;
      return [key, [cell.value, cell.state]];
    }),
  );
};
const run = (items: string[], operation: HashMapOperation, second: string[] = []) =>
  traceHashMap(createHashMapArray(items, second), operation).trace;
const words = (a: string, b: string) => run(lettersOf(a), { type: 'anagram' }, lettersOf(b));

describe('hash map lookups: pair with a target sum', () => {
  it('finds the pair in one pass, looking up what each number needs', () => {
    const trace = run(['8', '3', '11', '1', '6'], { type: 'pairSum', target: 9 });
    expect(trace.result).toEqual([0, 3]);
    expect(lines(trace)).toEqual([
      'pair-start',
      'pair-store',
      'pair-store',
      'pair-store',
      'pair-found',
    ]);
    const found = trace.steps.at(-1)!.scene;
    expect(table(found)).toEqual({
      '8': ['0', 'found'],
      '3': ['1', 'default'],
      '11': ['2', 'default'],
    });
    expect(found.meta).toMatchObject({ tableSide: 'right', tableRoom: 5, columns: 'index' });
  });

  it('works on unsorted input, where two pointers would miss the pair', () => {
    expect(run(['8', '1', '6', '3', '11', '4'], { type: 'pairSum', target: 7 }).result).toEqual([
      1, 2,
    ]);
  });

  it('uses a repeated value: 4 + 4 = 8', () => {
    expect(run(['4', '2', '4'], { type: 'pairSum', target: 8 }).result).toEqual([0, 2]);
  });

  it('says so when there is no pair, after one look at each number', () => {
    const trace = run(['1', '2', '3'], { type: 'pairSum', target: 100 });
    expect(trace.result).toBeUndefined();
    expect(keys(trace).at(-1)).toBe('map.pair.none');
    expect(trace.steps.at(-1)!.counters.reads).toBe(3);
  });

  it('needs two numbers', () => {
    expect(keys(run(['5'], { type: 'pairSum', target: 5 }))).toEqual(['map.pair.too-short']);
  });

  it('keeps room for every number in the map, so it doesn’t grow as it fills', () => {
    const trace = run(['8', '3', '11', '1', '6'], { type: 'pairSum', target: 100 });
    expect(new Set(trace.steps.map((step) => step.scene.meta?.tableRoom))).toEqual(new Set([5]));
  });
});

describe('hash map lookups: valid anagram', () => {
  it('counts the first word up and the second down, ending on all zeros', () => {
    const trace = words('listen', 'silent');
    expect(trace.result).toBe(true);
    expect(lines(trace).filter((line) => line === 'count-add')).toHaveLength(6);
    expect(lines(trace).filter((line) => line === 'anagram-take')).toHaveLength(6);
    expect(lines(trace).at(-1)).toBe('anagram-done');
    const counts = table(trace.steps.at(-1)!.scene);
    expect(
      Object.values(counts).every(([value, state]) => value === '0' && state === 'found'),
    ).toBe(true);
  });

  it('shows the second word as a row under the first', () => {
    const trace = words('rat', 'tar');
    const scene = trace.steps[0]!.scene;
    expect(scene.meta?.rows).toBe('word 2');
    expect(trace.steps.at(-1)!.a11y).toContain('word 2: T, A, R.');
  });

  it('stops at the first letter the first word has run out of', () => {
    const trace = words('rat', 'car');
    expect(trace.result).toBe(false);
    expect(keys(trace).at(-1)).toBe('map.anagram.missing');
  });

  it('stops before counting when the lengths differ', () => {
    const trace = words('apple', 'apples');
    expect(trace.result).toBe(false);
    expect(lines(trace)).toEqual(['anagram-lengths']);
  });

  it('catches a letter used too often: aab is not abb', () => {
    expect(words('aab', 'abb').result).toBe(false);
  });

  it('keeps room for each different letter of the first word', () => {
    const trace = words('level', 'vlele');
    expect(trace.steps.at(-1)!.scene.meta?.tableRoom).toBe(3);
  });
});

describe('hash map lookups: first unique character', () => {
  it('counts every letter, then stops at the first with a count of 1', () => {
    const trace = run(lettersOf('swiss'), { type: 'firstUnique' });
    expect(trace.result).toBe(1);
    expect(lines(trace)).toEqual([
      'count-start',
      ...Array<string>(5).fill('count-add'),
      'unique-check',
      'unique-found',
    ]);
    expect(table(trace.steps.at(-1)!.scene)).toEqual({
      S: ['3', 'default'],
      W: ['1', 'found'],
      I: ['1', 'default'],
    });
  });

  it('says so when every letter repeats', () => {
    const trace = run(lettersOf('abab'), { type: 'firstUnique' });
    expect(trace.result).toBe(-1);
    expect(keys(trace).at(-1)).toBe('map.unique.none');
  });

  it('takes the first letter when it is already unique', () => {
    expect(run(lettersOf('cab'), { type: 'firstUnique' }).result).toBe(0);
  });
});
