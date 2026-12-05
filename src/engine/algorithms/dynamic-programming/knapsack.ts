/**
 * 0/1 knapsack (ALGORITHM-CATALOG A12): the most value that fits in a bag of capacity W, each
 * item taken whole or left. Cell (i, c) is the best value using the first i items with capacity
 * c. For item i, either leave it (the cell above) or, if it fits, take it: its value plus the best
 * for the capacity left over, read from the row above. Reading the items back starts at the
 * bottom-right: a cell that differs from the one above means that row's item was taken.
 *
 * Code line ids: ks-start, ks-heavy, ks-best, ks-answer, ks-took, ks-not, ks-picked. Caption
 * keys: the `dp.ks.*` keys in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import {
  cleared,
  createKnapsack,
  numberAt,
  withCell,
  type CellAt,
  type DpModel,
  type KnapsackModel,
} from './model';
import { cellKey } from './to-scene';
import { runDp, type DpTracer } from './tracer';

type KnapsackTracer = DpTracer<KnapsackModel>;

const states = (entries: readonly (readonly [CellAt, ElementState])[]) =>
  Object.fromEntries(entries.map(([cell, state]) => [cellKey(cell), state]));

/** Refuses to read back from a table that hasn't been worked out. */
export function notFilled<M extends DpModel>(t: DpTracer<M>): boolean {
  if (t.model.filled) return false;
  t.fail('dp.not-filled', { key: 'dp.not-filled' }, { annotations: { container: 'error' } });
  return true;
}

/** Fills the table row by row; the bottom-right cell is the answer. */
export function solveKnapsack(t: KnapsackTracer): number {
  t.update(cleared);
  const { items, capacity } = t.model;
  const columns = Array.from({ length: capacity + 1 }, (_, c) => c);
  for (const c of columns) t.update((model) => withCell(model, [0, c], '0'));
  t.count('writes', columns.length);
  t.step({
    line: 'ks-start',
    caption: { key: 'dp.ks.start', params: { capacity } },
    annotations: { cells: states(columns.map((c) => [[0, c], 'active'])) },
  });

  items.forEach((item, k) => {
    const i = k + 1;
    for (const c of columns) {
      const here: CellAt = [i, c];
      const above: CellAt = [i - 1, c];
      const leave = numberAt(t.model, above);
      t.count('comparisons');
      t.count('reads');
      if (item.weight > c) {
        t.update((model) => withCell(model, here, String(leave)));
        t.count('writes');
        t.step({
          line: 'ks-heavy',
          caption: {
            key: 'dp.ks.heavy',
            params: { item: item.name, weight: item.weight, c, value: leave },
          },
          annotations: {
            cells: states([
              [here, 'active'],
              [above, 'visited'],
            ]),
            arrows: [[above, here]],
          },
          vars: { i, c },
        });
        continue;
      }
      const rest: CellAt = [i - 1, c - item.weight];
      const restValue = numberAt(t.model, rest);
      const take = item.value + restValue;
      const best = Math.max(take, leave);
      t.update((model) => withCell(model, here, String(best)));
      t.count('comparisons');
      t.count('reads');
      t.count('writes');
      t.step({
        line: 'ks-best',
        caption: {
          key: take > leave ? 'dp.ks.take' : 'dp.ks.leave',
          params: {
            item: item.name,
            c,
            leave,
            worth: item.value,
            rest: c - item.weight,
            restValue,
            take,
            value: best,
          },
        },
        annotations: {
          cells: states([
            [here, 'active'],
            [above, 'visited'],
            [rest, 'visited'],
          ]),
          arrows: [
            [above, here],
            [rest, here],
          ],
        },
        vars: { i, c },
      });
    }
  });

  t.update((model) => ({ ...model, filled: true }));
  const corner: CellAt = [items.length, capacity];
  const value = numberAt(t.model, corner);
  t.step({
    line: 'ks-answer',
    caption: { key: 'dp.ks.answer', params: { capacity, value } },
    annotations: { cells: states([[corner, 'found']]) },
  });
  return value;
}

/** Reads the chosen items back from the filled table, bottom row first. */
export function pickItems(t: KnapsackTracer): string[] | undefined {
  if (notFilled(t)) return undefined;
  const { items, capacity } = t.model;
  const path: [CellAt, ElementState][] = [];
  const taken: string[] = [];
  let c = capacity;
  for (let i = items.length; i >= 1; i--) {
    const item = items[i - 1]!;
    const here: CellAt = [i, c];
    const value = numberAt(t.model, here);
    const above = numberAt(t.model, [i - 1, c]);
    t.count('reads', 2);
    t.count('comparisons');
    if (value !== above) {
      taken.unshift(item.name);
      path.push([here, 'found']);
      t.step({
        line: 'ks-took',
        caption: {
          key: 'dp.ks.took',
          params: { item: item.name, value, above, weight: item.weight, rest: c - item.weight },
        },
        annotations: {
          cells: states([...path, [here, 'active']]),
          arrows: [[[i - 1, c - item.weight], here]],
        },
        vars: { i, c },
      });
      c -= item.weight;
    } else {
      path.push([here, 'visited']);
      t.step({
        line: 'ks-not',
        caption: { key: 'dp.ks.not', params: { item: item.name, value } },
        annotations: {
          cells: states([...path, [here, 'active']]),
          arrows: [[[i - 1, c], here]],
        },
        vars: { i, c },
      });
    }
  }
  const chosen = items.filter((item) => taken.includes(item.name));
  t.step({
    line: 'ks-picked',
    caption:
      chosen.length === 0
        ? { key: 'dp.ks.picked.none' }
        : {
            key: 'dp.ks.picked',
            params: {
              list: taken.join(', '),
              weight: chosen.reduce((sum, item) => sum + item.weight, 0),
              value: chosen.reduce((sum, item) => sum + item.value, 0),
            },
          },
    annotations: { cells: states(path) },
  });
  return taken;
}

/** The same items in an empty table for a new capacity (the sandbox's slider). */
export function setCapacity(t: KnapsackTracer, capacity: number): void {
  t.update((model) => createKnapsack(model.items, capacity));
  t.step({ caption: { key: 'dp.ks.set', params: { capacity } } });
}

export type KnapsackOperation =
  { type: 'solve' } | { type: 'pick' } | { type: 'setCapacity'; capacity: number };

export function traceKnapsack(model: KnapsackModel, operation: KnapsackOperation) {
  return runDp(
    `dp-knapsack.${operation.type}`,
    model,
    (t): number | readonly string[] | undefined => {
      switch (operation.type) {
        case 'solve':
          return solveKnapsack(t);
        case 'pick':
          return pickItems(t);
        case 'setCapacity':
          setCapacity(t, operation.capacity);
          return undefined;
      }
    },
  );
}
