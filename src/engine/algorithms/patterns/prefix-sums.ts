/**
 * Prefix sums (docs/patterns.md PT-4): one pass of running totals, then any range's sum is one
 * subtraction. Drawn on an array with the prefix row under it: prefix[j] sits under index j and
 * is the total of everything before index j, so the row has n + 1 cells and starts with 0.
 *
 * - build the running totals,
 * - range sum: indices l to r add up to prefix[r + 1] − prefix[l],
 * - count subarrays that sum to k: a map of the totals seen so far (total → how often, seeded
 *   with 0 → 1); a subarray ending here sums to k when an earlier total was total − k.
 *
 * Code line ids (prefix-sums sample): build-start, build-add, build-done (build); range-start,
 * range-look, range-answer (rangeSum); sumk-start, sumk-look, sumk-store, sumk-done (countK).
 * Caption keys: the `prefix.*` keys in content/captions.ts.
 */
import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Scene, Trace } from '../../core/types';
import {
  arrayToScene,
  createArray,
  type ArrayAnnotations,
  type ArrayModel,
  type ArrayPointer,
  type ArrayRow,
} from '../../structures/array';
import { describePattern } from './describe';

/** Numbers, one per slot. */
export function createPrefixArray(values: readonly string[] = []): ArrayModel {
  return createArray(values, Math.max(values.length, 1));
}

export const prefixToScene = (model: ArrayModel, annotations: ArrayAnnotations = {}): Scene =>
  arrayToScene(model, annotations);

type PrefixTracer = Tracer<ArrayModel, ArrayAnnotations>;

const PREFIX_ROW = 'prefix';

const numbersOf = (t: PrefixTracer) =>
  t.model.slots.slice(0, t.model.size).map((item) => Number(item!.value));

/** prefix[j] = the total of the first j numbers; n + 1 of them, starting with 0. */
const prefixOf = (numbers: readonly number[]) =>
  numbers.reduce<number[]>((sums, value, i) => [...sums, sums[i]! + value], [0]);

/**
 * The prefix row, its first `filled` cells shown, room kept for all n + 1 so it doesn't grow.
 * `states` picks cells out by index.
 */
function prefixRow(
  prefix: readonly number[],
  filled: number,
  states: Readonly<Record<number, ElementState>> = {},
): Pick<ArrayAnnotations, 'rows' | 'rowRoom'> {
  const row: ArrayRow = {
    label: PREFIX_ROW,
    indexed: true,
    cells: prefix.slice(0, filled).map((value, j) => ({
      id: `prefix-${j}`,
      value: String(value),
      state: states[j] ?? 'default',
    })),
  };
  return { rows: [row], rowRoom: prefix.length };
}

/** Item states by index. */
function byIndex(
  t: PrefixTracer,
  states: Readonly<Record<number, ElementState>>,
): Record<string, ElementState> {
  const result: Record<string, ElementState> = {};
  t.model.slots.forEach((item, index) => {
    const state = item ? states[index] : undefined;
    if (item && state) result[item.id] = state;
  });
  return result;
}

/** The same state for indices from…to, inclusive. */
const span = (from: number, to: number, state: ElementState) =>
  Object.fromEntries(
    Array.from({ length: Math.max(0, to - from + 1) }, (_, k) => [from + k, state]),
  ) as Record<number, ElementState>;

const at = (index: number): ArrayPointer[] => [{ label: 'i', index }];

/** Running totals, one item at a time. The prefix row. */
export function build(t: PrefixTracer): number[] {
  const numbers = numbersOf(t);
  const prefix = prefixOf(numbers);
  if (numbers.length === 0) {
    t.step({ caption: { key: 'prefix.empty' } });
    return prefix;
  }
  t.step({
    line: 'build-start',
    caption: { key: 'prefix.build.start' },
    annotations: prefixRow(prefix, 1, { 0: 'new' }),
  });
  numbers.forEach((value, i) => {
    t.count('reads');
    t.count('writes');
    t.step({
      line: 'build-add',
      caption: {
        key: 'prefix.build.add',
        params: { next: i + 1, i, before: prefix[i]!, value, total: prefix[i + 1]! },
      },
      vars: { i, value, total: prefix[i + 1]! },
      annotations: {
        highlight: byIndex(t, { ...span(0, i - 1, 'visited'), [i]: 'active' }),
        pointers: at(i),
        ...prefixRow(prefix, i + 2, { [i + 1]: 'new' }),
        meta: { total: prefix[i + 1]! },
      },
    });
  });
  t.step({
    line: 'build-done',
    caption: { key: 'prefix.build.done', params: { cells: prefix.length } },
    annotations: { ...prefixRow(prefix, prefix.length), meta: { total: prefix.at(-1)! } },
  });
  return prefix;
}

/**
 * The sum of indices l to r, inclusive, as prefix[r + 1] − prefix[l]. The prefix row is shown
 * already built: it's made once, in O(n), and then every range is one subtraction.
 */
export function rangeSum(t: PrefixTracer, l: number, r: number): number | undefined {
  const numbers = numbersOf(t);
  const n = numbers.length;
  if (n === 0 || l < 0 || r >= n || l > r) {
    t.step({ caption: { key: 'prefix.range.bad', params: { l, r, last: Math.max(n - 1, 0) } } });
    return undefined;
  }
  const prefix = prefixOf(numbers);
  const high = prefix[r + 1]!;
  const low = prefix[l]!;
  const sum = high - low;
  const pointers: ArrayPointer[] =
    l === r
      ? [{ label: 'l = r', index: l }]
      : [
          { label: 'l', index: l },
          { label: 'r', index: r },
        ];
  t.step({
    line: 'range-start',
    caption: { key: 'prefix.range.start', params: { l, r } },
    vars: { l, r },
    annotations: {
      highlight: byIndex(t, span(l, r, 'active')),
      pointers,
      ...prefixRow(prefix, prefix.length),
    },
  });
  t.count('reads');
  t.count('reads');
  t.step({
    line: 'range-look',
    caption: { key: 'prefix.range.look', params: { end: r + 1, high, l, low } },
    vars: { l, r, high, low },
    annotations: {
      highlight: byIndex(t, span(l, r, 'active')),
      pointers,
      ...prefixRow(prefix, prefix.length, { [l]: 'active', [r + 1]: 'active' }),
    },
  });
  t.step({
    line: 'range-answer',
    caption: { key: 'prefix.range.answer', params: { l, r, high, low, sum } },
    vars: { l, r, high, low, sum },
    annotations: {
      highlight: byIndex(t, span(l, r, 'found')),
      pointers,
      ...prefixRow(prefix, prefix.length, { [l]: 'dimmed', [r + 1]: 'found' }),
      meta: { sum },
    },
  });
  return sum;
}

/**
 * How many subarrays (runs of neighbours) sum to k, in one pass: keep the running total, and a map
 * of how often each total has been seen. A run ending here sums to k exactly when an earlier
 * total was total − k, so add how often that was seen. Works with negative numbers, where a
 * sliding window can't.
 */
export function countK(t: PrefixTracer, k: number): number {
  const numbers = numbersOf(t);
  const prefix = prefixOf(numbers);
  if (numbers.length === 0) {
    t.step({ caption: { key: 'prefix.empty' } });
    return 0;
  }
  const seen = new Map<number, number>([[0, 1]]);
  const room = prefix.length;
  const table = (states: Readonly<Record<string, ElementState>> = {}) => ({
    columns: ['seen'],
    rows: [...seen].map(([total, times]) => ({
      label: String(total),
      cells: [
        {
          id: `seen-${total}`,
          value: String(times),
          state: states[String(total)] ?? ('default' as const),
        },
      ],
    })),
    room,
    side: 'right' as const,
  });
  let count = 0;

  t.step({
    line: 'sumk-start',
    caption: { key: 'prefix.k.start', params: { k } },
    vars: { k, count },
    annotations: { ...prefixRow(prefix, 1), table: table({ '0': 'new' }), meta: { count } },
  });
  numbers.forEach((_, i) => {
    const total = prefix[i + 1]!;
    const need = total - k;
    const times = seen.get(need) ?? 0;
    count += times;
    t.count('reads');
    t.count('comparisons');
    /** Where the runs that end here start: the earlier totals equal to `need`. */
    const starts = prefix.slice(0, i + 1).flatMap((value, j) => (value === need ? [j] : []));
    const latest = starts.at(-1);
    t.step({
      line: 'sumk-look',
      caption:
        times === 0
          ? { key: 'prefix.k.miss', params: { total, k, need } }
          : {
              key: times === 1 ? 'prefix.k.match-one' : 'prefix.k.match-many',
              params: { total, k, need, times, count },
            },
      vars: { i, total, need, count },
      annotations: {
        highlight: byIndex(
          t,
          latest === undefined
            ? { ...span(0, i - 1, 'visited'), [i]: 'active' }
            : { ...span(0, latest - 1, 'visited'), ...span(latest, i, 'found') },
        ),
        pointers: at(i),
        ...prefixRow(prefix, i + 2, {
          ...Object.fromEntries(starts.map((j) => [j, 'found' as const])),
          [i + 1]: 'active',
        }),
        table: table(times === 0 ? {} : { [String(need)]: 'found' }),
        meta: { count },
      },
    });
    seen.set(total, (seen.get(total) ?? 0) + 1);
    t.count('writes');
    t.step({
      line: 'sumk-store',
      caption: { key: 'prefix.k.store', params: { total, times: seen.get(total)! } },
      vars: { i, total, need, count },
      annotations: {
        highlight: byIndex(t, { ...span(0, i - 1, 'visited'), [i]: 'active' }),
        pointers: at(i),
        ...prefixRow(prefix, i + 2),
        table: table({ [String(total)]: 'new' }),
        meta: { count },
      },
    });
  });
  t.step({
    line: 'sumk-done',
    caption: { key: 'prefix.k.done', params: { k, count } },
    vars: { k, count },
    annotations: { ...prefixRow(prefix, prefix.length), table: table(), meta: { count } },
  });
  return count;
}

export type PrefixOperation =
  { type: 'build' } | { type: 'rangeSum'; l: number; r: number } | { type: 'countK'; k: number };

/** Runs one prefix-sums operation: the trace to play, and the model to continue from. */
export function tracePrefix(
  model: ArrayModel,
  operation: PrefixOperation,
): { trace: Trace<unknown>; model: ArrayModel } {
  return runTrace(
    {
      operation: `prefix-sums.${operation.type}`,
      model,
      toScene: prefixToScene,
      describe: describePattern,
    },
    (t): unknown => {
      switch (operation.type) {
        case 'build':
          return build(t);
        case 'rangeSum':
          return rangeSum(t, operation.l, operation.r);
        case 'countK':
          return countK(t, operation.k);
      }
    },
  );
}
