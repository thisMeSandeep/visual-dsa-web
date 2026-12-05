/**
 * Climbing stairs, three ways (ALGORITHM-CATALOG A12). ways(n), the number of ways up n stairs
 * taking 1 or 2 at a time, is ways(n − 1) + ways(n − 2): the last move was one stair or two.
 * ways(0) = ways(1) = 1. The top row holds the answers; the bottom row counts how many times
 * each one was worked out.
 *
 * - `naive`: plain recursion, keeping nothing, so the same answers are worked out again and again.
 * - `memo`: the same recursion, top down, writing each answer in a memo (the top row) and reading
 *   it from there the next time. A ? marks an answer being worked out.
 * - `tabulate`: bottom up, filling the row from the left, each cell from the two before it.
 *
 * Code line ids: naive-call, naive-base, memo-hit, memo-base, memo-call, memo-fill, table-base,
 * table-fill, table-done. Caption keys: the `dp.naive.*`, `dp.memo.*` and `dp.table.*` keys.
 */
import type { ElementState } from '../../core/types';
import {
  cleared,
  createStairs,
  numberAt,
  STAIRS_ROWS,
  withCell,
  type CellAt,
  type StairsModel,
} from './model';
import { cellKey } from './to-scene';
import { runDp, timesText, type DpTracer } from './tracer';

type StairsTracer = DpTracer<StairsModel>;

const ways = (i: number): CellAt => [STAIRS_ROWS.ways, i];
const times = (i: number): CellAt => [STAIRS_ROWS.times, i];
const states = (entries: readonly (readonly [CellAt, ElementState])[]) =>
  Object.fromEntries(entries.map(([cell, state]) => [cellKey(cell), state]));

/** How many calls plain recursion makes for ways(n). */
export function naiveCalls(n: number): number {
  let [before, last] = [1, 1];
  for (let i = 2; i <= n; i++) [before, last] = [last, 1 + last + before];
  return last;
}

/** Adds one to how many times ways(i) has been worked out; returns the new count. */
function workedOut(t: StairsTracer, i: number): number {
  const count = numberAt(t.model, times(i)) + 1;
  t.update((model) => withCell(model, times(i), String(count)));
  return count;
}

const write = (t: StairsTracer, i: number, value: number | string) => {
  t.update((model) => withCell(model, ways(i), String(value)));
  t.count('writes');
};

/** Plain recursion: ways(n) = ways(n − 1) + ways(n − 2), keeping nothing. */
export function naive(t: StairsTracer): number {
  t.update(cleared);
  let calls = 0;
  const call = (i: number): number => {
    calls++;
    const count = workedOut(t, i);
    const base = i <= 1;
    t.step({
      line: base ? 'naive-base' : 'naive-call',
      caption: {
        key: base ? 'dp.naive.base' : count === 1 ? 'dp.naive.first' : 'dp.naive.again',
        params: { i, a: i - 1, b: i - 2, times: timesText(count) },
      },
      annotations: { cells: states([[times(i), 'active']]) },
      vars: { i },
    });
    if (base) return 1;
    t.count('comparisons');
    return call(i - 1) + call(i - 2);
  };
  const { n } = t.model;
  const result = call(n);
  const counts = t.model.cells[STAIRS_ROWS.times]!.map(Number);
  const most = counts.indexOf(Math.max(...counts));
  t.step({
    caption: {
      key: 'dp.naive.done',
      params: { n, answer: result, calls, most, times: timesText(counts[most]!) },
    },
    annotations: { cells: states([[times(most), 'found']]) },
  });
  return result;
}

/** Top down with a memo: work each ways(i) out once, then read it back. */
export function memo(t: StairsTracer): number {
  t.update(cleared);
  let calls = 0;
  const ask = (i: number): number => {
    calls++;
    const known = t.model.cells[STAIRS_ROWS.ways]![i]!;
    if (known !== '') {
      t.count('reads');
      t.step({
        line: 'memo-hit',
        caption: { key: 'dp.memo.hit', params: { i, value: known } },
        annotations: { cells: states([[ways(i), 'visited']]) },
        vars: { i },
      });
      return Number(known);
    }
    if (i <= 1) {
      write(t, i, 1);
      workedOut(t, i);
      t.step({
        line: 'memo-base',
        caption: { key: 'dp.memo.base', params: { i } },
        annotations: { cells: states([[ways(i), 'active']]) },
        vars: { i },
      });
      return 1;
    }
    write(t, i, '?');
    t.step({
      line: 'memo-call',
      caption: { key: 'dp.memo.call', params: { i, a: i - 1, b: i - 2 } },
      annotations: { cells: states([[ways(i), 'active']]) },
      vars: { i },
    });
    const x = ask(i - 1);
    const y = ask(i - 2);
    write(t, i, x + y);
    workedOut(t, i);
    t.count('reads', 2);
    t.step({
      line: 'memo-fill',
      caption: { key: 'dp.memo.fill', params: { i, a: i - 1, b: i - 2, x, y, value: x + y } },
      annotations: {
        cells: states([
          [ways(i), 'active'],
          [ways(i - 1), 'visited'],
          [ways(i - 2), 'visited'],
        ]),
        arrows: [
          [ways(i - 1), ways(i)],
          [ways(i - 2), ways(i)],
        ],
      },
      vars: { i },
    });
    return x + y;
  };
  const { n } = t.model;
  const result = ask(n);
  t.update((model) => ({ ...model, filled: true }));
  t.step({
    caption: {
      key: 'dp.memo.done',
      params: { n, answer: result, calls, naive: naiveCalls(n) },
    },
    annotations: { cells: states([[ways(n), 'found']]) },
  });
  return result;
}

/** Bottom up: the base cases first, then each cell from the two to its left. */
export function tabulate(t: StairsTracer): number {
  t.update(cleared);
  const { n } = t.model;
  for (const i of [0, 1]) {
    write(t, i, 1);
    workedOut(t, i);
  }
  t.step({
    line: 'table-base',
    caption: { key: 'dp.table.base' },
    annotations: {
      cells: states([
        [ways(0), 'active'],
        [ways(1), 'active'],
      ]),
    },
  });
  for (let i = 2; i <= n; i++) {
    const x = numberAt(t.model, ways(i - 1));
    const y = numberAt(t.model, ways(i - 2));
    write(t, i, x + y);
    workedOut(t, i);
    t.count('reads', 2);
    t.step({
      line: 'table-fill',
      caption: { key: 'dp.table.fill', params: { i, a: i - 1, b: i - 2, x, y, value: x + y } },
      annotations: {
        cells: states([
          [ways(i), 'active'],
          [ways(i - 1), 'visited'],
          [ways(i - 2), 'visited'],
        ]),
        arrows: [
          [ways(i - 1), ways(i)],
          [ways(i - 2), ways(i)],
        ],
      },
      vars: { i },
    });
  }
  t.update((model) => ({ ...model, filled: true }));
  const result = numberAt(t.model, ways(n));
  t.step({
    line: 'table-done',
    caption: { key: 'dp.table.done', params: { n, answer: result } },
    annotations: { cells: states([[ways(n), 'found']]) },
  });
  return result;
}

/** A fresh, empty table for `n` stairs (the sandbox's slider). */
export function setStairs(t: StairsTracer, n: number): void {
  t.update(() => createStairs(n));
  t.step({ caption: { key: 'dp.stairs.set', params: { n } } });
}

export type StairsOperation =
  { type: 'naive' } | { type: 'memo' } | { type: 'tabulate' } | { type: 'setN'; n: number };

export function traceStairs(model: StairsModel, operation: StairsOperation) {
  return runDp(`dp-stairs.${operation.type}`, model, (t): number | undefined => {
    switch (operation.type) {
      case 'naive':
        return naive(t);
      case 'memo':
        return memo(t);
      case 'tabulate':
        return tabulate(t);
      case 'setN':
        setStairs(t, operation.n);
        return undefined;
    }
  });
}
