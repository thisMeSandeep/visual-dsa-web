/**
 * N-Queens (docs/patterns.md PT-15): put n queens on an n × n board so that none attacks another.
 * Backtracking again, with a row per level of the tree: choose a safe square, explore the next
 * row, and undo when a row has none. Drawn on the `grid` renderer, with a × on each square of the
 * rows still to fill that a queen attacks. It stops at the first answer.
 *
 * Code line ids (backtracking sample): queen-start, queen-safe, queen-place, queen-undo,
 * queen-done, queen-none. Caption keys: the `bt.queens.*` keys in content/captions.ts.
 */
import { config } from '@/config';

import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Scene, SceneElement, Trace } from '../../core/types';
import { cellId, cellText, type Cell } from './grid-model';

export type QueensModel = Readonly<{
  n: number;
  /** The column of the queen in each row, from the top. */
  queens: readonly number[];
  /** How many times a queen has been placed, once a search has started. */
  placed?: number;
  /** Every row has its queen. */
  solved?: boolean;
}>;

/** Per-step highlights. */
export type QueensAnnotations = {
  /** The square being looked at. */
  at?: Cell;
  /** A row with no safe square. */
  stuck?: number;
};

type QueensTracer = Tracer<QueensModel, QueensAnnotations>;

/** An empty board. Throws RangeError for one that can't be drawn. */
export function createQueens(n: number): QueensModel {
  const { min, max } = config.patterns.backtracking.board;
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new RangeError(`The board's side is a whole number from ${min} to ${max}`);
  }
  return { n, queens: [] };
}

/** Whether no queen shares the square's column or a diagonal. Each row only ever has one. */
export const isSafe = (queens: readonly number[], { row, col }: Cell) =>
  queens.every((at, above) => at !== col && Math.abs(at - col) !== Math.abs(above - row));

/** Board → scene: a cell in a `grid` slot for each square. */
export function queensToScene(
  { n, queens, placed, solved = false }: QueensModel,
  { at, stuck }: QueensAnnotations = {},
): Scene {
  const squares = Array.from({ length: n }, (_, row) =>
    Array.from({ length: n }, (_, col): SceneElement => {
      const hasQueen = queens[row] === col;
      const attacked = row >= queens.length && !isSafe(queens, { row, col });
      const state: ElementState =
        at?.row === row && at.col === col
          ? 'active'
          : row === stuck
            ? 'error'
            : hasQueen
              ? solved
                ? 'found'
                : 'visited'
              : attacked
                ? 'dimmed'
                : 'default';
      return {
        kind: 'cell',
        id: cellId({ row, col }),
        value: hasQueen ? 'Q' : attacked ? '×' : '',
        state,
        slot: { type: 'grid', row, col },
      };
    }),
  ).flat();
  return {
    renderer: 'grid',
    elements: squares,
    meta: {
      gridRows: n,
      gridCols: n,
      ...(stuck === undefined ? {} : { stuck }),
      // For the sandbox's slider and stat strip.
      n,
      queens: queens.length,
      ...(placed === undefined ? {} : { placed }),
    },
  };
}

/**
 * Screen-reader summary of a board (F-1105), e.g. "Board, 4 by 4. Queens at (0, 0), (1, 2).
 * Row 2 has no safe square."
 */
export function describeQueens(scene: Scene): string {
  const { n, stuck } = scene.meta ?? {};
  const queens = scene.elements.flatMap((element) =>
    element.kind === 'cell' && element.value === 'Q' && element.slot.type === 'grid'
      ? [cellText(element.slot)]
      : [],
  );
  return [
    `Board, ${n} by ${n}.`,
    queens.length === 0 ? 'No queens.' : `Queens at ${queens.join(', ')}.`,
    ...(stuck === undefined ? [] : [`Row ${stuck} has no safe square.`]),
  ].join(' ');
}

/** The first safe square in a row, from column `from` on. Counts each square looked at. */
function safeFrom(t: QueensTracer, row: number, from: number): number | undefined {
  const { n, queens } = t.model;
  for (let col = from; col < n; col++) {
    t.count('comparisons');
    if (isSafe(queens, { row, col })) return col;
  }
  return undefined;
}

function solve(t: QueensTracer): boolean {
  const { n } = t.model;
  const vars = (row: number) => ({ row, queens: `[${t.model.queens.join(', ')}]` });
  t.step({ line: 'queen-start', caption: { key: 'bt.queens.start' }, vars: vars(0) });
  let row = 0;
  let col = safeFrom(t, 0, 0);
  let isRetry = false;
  for (;;) {
    if (col !== undefined) {
      const at = { row, col };
      const chosen = col;
      t.count('writes');
      t.update((model) => ({
        ...model,
        queens: [...model.queens, chosen],
        placed: (model.placed ?? 0) + 1,
      }));
      t.step({
        line: 'queen-place',
        caption: {
          key: isRetry ? 'bt.queens.place.next' : 'bt.queens.place',
          params: { row, cell: cellText(at) },
        },
        annotations: { at },
        vars: vars(row),
      });
      row++;
      if (row === n) break;
      isRetry = false;
      col = safeFrom(t, row, 0);
      continue;
    }

    t.step({
      line: 'queen-safe',
      caption: { key: 'bt.queens.stuck', params: { row } },
      annotations: { stuck: row },
      vars: vars(row),
    });
    // Back up to the last row with another safe square, taking its queen off too.
    const before = row;
    while (col === undefined && row > 0) {
      row--;
      const was = t.model.queens[row]!;
      t.count('writes');
      t.update((model) => ({ ...model, queens: model.queens.slice(0, row) }));
      col = safeFrom(t, row, was + 1);
      if (col !== undefined) {
        const at = { row, col: was };
        t.step({
          line: 'queen-undo',
          caption: {
            key: before - row > 1 ? 'bt.queens.undo.more' : 'bt.queens.undo',
            params: { row, cell: cellText(at) },
          },
          annotations: { at },
          vars: vars(row),
        });
      }
    }
    if (col === undefined) {
      t.step({
        line: 'queen-none',
        caption: { key: 'bt.queens.none', params: { n } },
        vars: vars(0),
      });
      return false;
    }
    isRetry = true;
  }

  t.update((model) => ({ ...model, solved: true }));
  const placed = t.model.placed!;
  t.step({
    line: 'queen-done',
    caption: {
      key: n === 1 ? 'bt.queens.done.one' : 'bt.queens.done',
      params: { n, placed, all: (n ** n).toLocaleString('en-US') },
    },
    vars: vars(n),
  });
  return true;
}

/** Places the queens on an empty board: the trace to play, and the board it leaves. */
export function traceQueens(model: QueensModel): { trace: Trace<boolean>; model: QueensModel } {
  return runTrace(
    {
      operation: 'backtracking.queens',
      model: createQueens(model.n),
      toScene: queensToScene,
      describe: describeQueens,
    },
    solve,
  );
}
