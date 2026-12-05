/**
 * Dynamic programming (ALGORITHM-CATALOG A12): a problem worked out by filling a table, each cell
 * the answer to a smaller problem, written down once and read again instead of worked out again.
 * Three problems, each with its own table:
 *
 * - Climbing stairs: how many ways up n stairs taking 1 or 2 at a time. One row of answers,
 *   ways(0) to ways(n), and a row counting how often each one was worked out.
 * - 0/1 knapsack: the most value that fits in a bag, each item taken whole or left. A row per
 *   item (after a row for no items), a column per capacity from 0 up.
 * - Longest common subsequence of two words: a row per letter of the first, a column per letter
 *   of the second, each after an empty row and column.
 *
 * Plain immutable data plus pure functions. Cells hold text: '' until something is written there.
 */
import { config } from '@/config';

export type DpProblem = 'stairs' | 'knapsack' | 'lcs';

export type KnapsackItem = Readonly<{ name: string; weight: number; value: number }>;

type Table = Readonly<{
  /** Rows of cells, top first; '' where nothing is written yet. */
  cells: readonly (readonly string[])[];
  /** Whether the whole table has been worked out, so its answer can be read back. */
  filled: boolean;
}>;

export type StairsModel = Table & Readonly<{ problem: 'stairs'; n: number }>;
export type KnapsackModel = Table &
  Readonly<{ problem: 'knapsack'; items: readonly KnapsackItem[]; capacity: number }>;
export type LcsModel = Table & Readonly<{ problem: 'lcs'; a: string; b: string }>;
export type DpModel = StairsModel | KnapsackModel | LcsModel;

/** A cell by row and column. */
export type CellAt = readonly [row: number, col: number];

/** Stairs rows: the answers, and how many times each was worked out. */
export const STAIRS_ROWS = { ways: 0, times: 1 } as const;

const { stairs, knapsack, lcs } = config.dynamicProgramming;
const { valueRange } = config.engine;

const emptyTable = (rows: number, cols: number): string[][] =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''));

const isWhole = (n: number, min: number, max: number) =>
  Number.isInteger(n) && n >= min && n <= max;

/** The stairs table for n stairs: ways(0) to ways(n), all empty. Throws RangeError. */
export function createStairs(n: number): StairsModel {
  if (!isWhole(n, 1, stairs.maxN)) {
    throw new RangeError(`The stairs go from 1 to ${stairs.maxN}, got ${n}`);
  }
  return { problem: 'stairs', n, cells: emptyTable(2, n + 1), filled: false };
}

/** Item names, given in this order. */
const ITEM_NAMES = 'ABCDEFGHIJ';

/** The knapsack table: a row for no items, then one per item; a column per capacity 0 to W. */
export function createKnapsack(
  items: readonly Readonly<{ weight: number; value: number; name?: string }>[],
  capacity: number,
): KnapsackModel {
  if (!isWhole(capacity, 1, knapsack.maxCapacity)) {
    throw new RangeError(`The capacity goes from 1 to ${knapsack.maxCapacity}, got ${capacity}`);
  }
  if (items.length < 1 || items.length > knapsack.maxItems) {
    throw new RangeError(
      `A knapsack here has 1 to ${knapsack.maxItems} items, got ${items.length}`,
    );
  }
  const named = items.map((item, i) => {
    if (!isWhole(item.weight, 1, knapsack.maxCapacity)) {
      throw new RangeError(`Weights go from 1 to ${knapsack.maxCapacity}, got ${item.weight}`);
    }
    if (!isWhole(item.value, 1, valueRange.max)) {
      throw new RangeError(`Values go from 1 to ${valueRange.max}, got ${item.value}`);
    }
    return {
      name: item.name ?? ITEM_NAMES[i] ?? String(i + 1),
      weight: item.weight,
      value: item.value,
    };
  });
  return {
    problem: 'knapsack',
    items: named,
    capacity,
    cells: emptyTable(named.length + 1, capacity + 1),
    filled: false,
  };
}

/** Why a word can't go in the subsequence table, or undefined if it can: 1 to maxLength letters. */
export function wordProblem(word: string): string | undefined {
  if (word.length < 1 || word.length > lcs.maxLength) {
    return `A word here has 1 to ${lcs.maxLength} letters, got ${word.length}`;
  }
  if (!/^[A-Za-z]+$/.test(word)) return `Use letters only, got "${word}"`;
  return undefined;
}

/** The subsequence table: an empty row and column, then a row per letter of `a`, column of `b`. */
export function createLcs(a: string, b: string): LcsModel {
  for (const word of [a, b]) {
    const problem = wordProblem(word);
    if (problem) throw new RangeError(problem);
  }
  const [upperA, upperB] = [a.toUpperCase(), b.toUpperCase()];
  return {
    problem: 'lcs',
    a: upperA,
    b: upperB,
    cells: emptyTable(upperA.length + 1, upperB.length + 1),
    filled: false,
  };
}

/** The model with `value` written at a cell. */
export function withCell<M extends DpModel>(model: M, [row, col]: CellAt, value: string): M {
  return {
    ...model,
    cells: model.cells.map((cells, r) =>
      r === row ? cells.map((cell, c) => (c === col ? value : cell)) : cells,
    ),
  };
}

/** The model emptied again, ready to be worked out another way. */
export const cleared = <M extends DpModel>(model: M): M => ({
  ...model,
  cells: model.cells.map((cells) => cells.map(() => '')),
  filled: false,
});

/** A cell's value as a number (0 for an empty one). */
export const numberAt = (model: DpModel, [row, col]: CellAt) =>
  Number(model.cells[row]?.[col] || 0);

/** What the table's rows and columns are called, and what each side means. */
export function headers(model: DpModel): {
  rows: string[];
  columns: string[];
  rowTitle?: string;
  colTitle: string;
} {
  const count = (n: number) => Array.from({ length: n + 1 }, (_, i) => String(i));
  switch (model.problem) {
    case 'stairs':
      return { rows: ['ways', 'times'], columns: count(model.n), colTitle: 'stairs' };
    case 'knapsack':
      return {
        rows: [
          'none',
          ...model.items.map((item) => `${item.name} (${item.weight}, ${item.value})`),
        ],
        columns: count(model.capacity),
        rowTitle: 'item (w, v)',
        colTitle: 'capacity',
      };
    case 'lcs':
      return {
        rows: ['–', ...model.a],
        columns: ['–', ...model.b],
        rowTitle: model.a,
        colTitle: model.b,
      };
  }
}

/** The answer, once the table is filled: the last cell of the answer row. */
export function answer(model: DpModel): string | undefined {
  if (!model.filled) return undefined;
  const row = model.problem === 'stairs' ? STAIRS_ROWS.ways : model.cells.length - 1;
  return model.cells[row]?.at(-1);
}
