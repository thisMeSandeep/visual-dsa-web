/**
 * Grids (docs/patterns.md PT-14): the model, its scene and its screen-reader text. A grid is rows
 * of cells, each open or blocked, and four problems share it:
 *
 * - fill: every cell you can reach from one start.
 * - islands: how many separate groups of open cells there are. Open is land, blocked is water.
 * - maze: the fewest steps from a start to a goal.
 * - spread: how long until something that begins in several cells reaches all of them.
 *
 * `plain` is a grid with nothing to solve, to show that it's a graph. Plain immutable data plus
 * pure functions.
 */
import { config } from '@/config';

import type { ElementState, Scene, SceneElement } from '../../core/types';

/** A cell's place, counted from 0 at the top left. */
export type Cell = Readonly<{ row: number; col: number }>;

export type GridProblem = 'plain' | 'fill' | 'islands' | 'maze' | 'spread';

/** What's been worked out about a cell: its number, and how it looks. */
export type GridMark = Readonly<{ text: string; state: ElementState }>;

export type GridModel = Readonly<{
  problem: GridProblem;
  /** Rows from the top: whether each cell is open. */
  open: readonly (readonly boolean[])[];
  /** Where the search starts: one cell for fill and maze, any number for spread. */
  starts: readonly Cell[];
  goal?: Cell;
  /** By `cellKey`. Empty until the problem has run. */
  marks: Readonly<Record<string, GridMark>>;
  /** Draw a line between every two open cells next to each other: the grid as a graph. */
  links?: boolean;
  /** The answer, once it's worked out. −1 means it can't be done. */
  answer?: number;
  /** Maze: the shortest path, from the start to the goal. */
  path?: readonly Cell[];
}>;

/** Per-step highlights. */
export type GridAnnotations = {
  /** States by `cellKey`, over what the marks say. */
  states?: Readonly<Record<string, ElementState>>;
  /** An arrow from one cell to the one next to it. */
  arrow?: Readonly<{ from: Cell; to: Cell }>;
  /** What's waiting: the queue (front first), or the calls (the first one first). */
  waiting?: readonly Cell[];
  /** Those of `waiting` that just joined. */
  joined?: readonly Cell[];
};

const { rows: rowLimits, cols: colLimits } = config.patterns.grid;

export const cellKey = ({ row, col }: Cell) => `${row}-${col}`;
export const cellId = (cell: Cell) => `cell-${cellKey(cell)}`;
/** "(1, 2)": row 1, column 2, as captions name a cell. One off the grid gets a real minus sign. */
export const cellText = ({ row, col }: Cell) => `(${row}, ${col})`.replace('-', '−');
export const sameCell = (a: Cell, b: Cell) => a.row === b.row && a.col === b.col;

/** The four ways out of a cell, in the order every search here tries them. */
export const DIRECTIONS = [
  { name: 'up', row: -1, col: 0 },
  { name: 'right', row: 0, col: 1 },
  { name: 'down', row: 1, col: 0 },
  { name: 'left', row: 0, col: -1 },
] as const;

type Open = GridModel['open'];
export const onGrid = (open: Open, { row, col }: Cell) => open[row]?.[col] !== undefined;
export const isOpen = (open: Open, { row, col }: Cell) => open[row]?.[col] === true;

/** The open cells next to one, in DIRECTIONS order. */
export const neighbours = (open: Open, cell: Cell): Cell[] =>
  DIRECTIONS.map((d) => ({ row: cell.row + d.row, col: cell.col + d.col })).filter((next) =>
    isOpen(open, next),
  );

/** Every open cell, in reading order. */
export const openCells = (open: Open): Cell[] =>
  open.flatMap((cells, row) => cells.flatMap((isIt, col) => (isIt ? [{ row, col }] : [])));

/** What a blocked cell, and an open one, are called in each problem. */
export const cellNames = (problem: GridProblem) =>
  problem === 'islands' ? { blocked: 'water', open: 'land' } : { blocked: 'a wall', open: 'open' };

/** How many starts each problem needs. */
const STARTS = { plain: 0, fill: 1, islands: 0, maze: 1, spread: Infinity } as const;

/**
 * A grid from its rows as text: `.` open, `#` blocked, `S` a start and `G` the goal (both open).
 * Throws RangeError for one that can't be drawn, or hasn't what its problem needs.
 */
export function createGrid(problem: GridProblem, rows: readonly string[]): GridModel {
  const cols = rows[0]?.length ?? 0;
  if (rows.length < rowLimits.min || rows.length > rowLimits.max) {
    throw new RangeError(`A grid has ${rowLimits.min} to ${rowLimits.max} rows`);
  }
  if (cols < colLimits.min || cols > colLimits.max || rows.some((row) => row.length !== cols)) {
    throw new RangeError(
      `Every row needs the same number of cells, from ${colLimits.min} to ${colLimits.max}`,
    );
  }
  const strange = rows.join('').match(/[^.#SG]/);
  if (strange) throw new RangeError(`Use . # S and G for cells, not "${strange[0]}"`);
  const find = (letter: string): Cell[] =>
    rows.flatMap((text, row) =>
      [...text].flatMap((char, col) => (char === letter ? [{ row, col }] : [])),
    );
  const starts = find('S');
  const goals = find('G');
  const wanted = STARTS[problem];
  if (wanted === Infinity ? false : starts.length !== wanted) {
    throw new RangeError(`This problem needs ${wanted} start cells (S), got ${starts.length}`);
  }
  if (goals.length !== (problem === 'maze' ? 1 : 0)) {
    throw new RangeError('A maze has one goal (G), and no other problem has any');
  }
  return {
    problem,
    open: rows.map((text) => [...text].map((char) => char !== '#')),
    starts,
    ...(goals[0] ? { goal: goals[0] } : {}),
    marks: {},
  };
}

/** The same grid with nothing worked out, ready to run or edit. */
export function clearedGrid(model: GridModel): GridModel {
  const { answer: _answer, path: _path, links: _links, ...rest } = model;
  return { ...rest, marks: {} };
}

/** The row under the grid for what's waiting, in the problems that have one. */
const WAITING: Partial<Record<GridProblem, string>> = {
  fill: 'call stack',
  maze: 'queue',
  spread: 'queue',
};

/**
 * The cells waiting, as a row as wide as the grid. What doesn't fit becomes a count: the back of
 * a queue, but the oldest calls of a stack, since the newest one is what runs next.
 */
function waitingRow(
  row: string,
  cells: readonly Cell[],
  joined: ReadonlySet<string>,
  room: number,
): SceneElement[] {
  const element = (
    id: string,
    value: string,
    state: ElementState,
    index: number,
  ): SceneElement => ({
    kind: 'cell',
    id: `waiting-${id}`,
    value,
    state,
    slot: { type: 'row', row, index },
  });
  const show = (shown: readonly Cell[], from: number) =>
    shown.map((cell, i) =>
      element(
        cellKey(cell),
        `${cell.row},${cell.col}`,
        joined.has(cellKey(cell)) ? 'new' : 'default',
        from + i,
      ),
    );
  if (cells.length <= room) return show(cells, 0);
  const fits = room - 1;
  const more = `+${cells.length - fits}`;
  return row === 'queue'
    ? [...show(cells.slice(0, fits), 0), element('more', more, 'default', fits)]
    : [element('more', more, 'default', 0), ...show(cells.slice(-fits), 1)];
}

/** The answer as the stat strip shows it. */
const answerText = (problem: GridProblem, answer: number) =>
  answer >= 0 ? answer : problem === 'spread' ? 'never' : 'no path';

/**
 * Grid → scene for the `grid` renderer: a cell in a `grid` slot each, and edges between them for
 * the graph's lines and a step's arrow. Meta has the grid's size (`gridRows`, `gridCols`), the row
 * under it (`rows`, as rows.ts reads it) and `rowSpace`, the row to keep room for whether or not
 * it's drawn, so nothing moves when a search starts or the learner edits the grid after one.
 */
export function gridToScene(
  model: GridModel,
  { states = {}, arrow, waiting, joined = [] }: GridAnnotations = {},
): Scene {
  const { problem, open, starts, goal, marks } = model;
  const cols = open[0]?.length ?? 0;
  const letters = new Map([
    ...starts.map((start): [string, string] => [cellKey(start), 'S']),
    ...(goal ? ([[cellKey(goal), 'G']] as [string, string][]) : []),
  ]);
  const cells = open.flatMap((line, row) =>
    line.map((isIt, col): SceneElement => {
      const key = cellKey({ row, col });
      const mark = marks[key];
      const letter = letters.get(key);
      return {
        kind: 'cell',
        id: cellId({ row, col }),
        value: mark?.text ?? letter ?? '',
        // Once a start or the goal has a number, its letter goes under it.
        ...(mark && letter ? { detail: letter } : {}),
        state: states[key] ?? mark?.state ?? (isIt ? 'default' : 'blocked'),
        slot: { type: 'grid', row, col },
      };
    }),
  );
  const links = model.links
    ? openCells(open).flatMap((cell) =>
        neighbours(open, cell)
          // Each pair once: to the right and down.
          .filter((next) => next.row > cell.row || next.col > cell.col)
          .map((next): SceneElement => ({
            kind: 'edge',
            id: `link-${cellKey(cell)}-${cellKey(next)}`,
            from: cellId(cell),
            to: cellId(next),
            directed: false,
            state: 'default',
          })),
      )
    : [];
  const row = WAITING[problem];
  return {
    renderer: 'grid',
    elements: [
      ...cells,
      ...links,
      ...(arrow
        ? [
            {
              kind: 'edge',
              id: `step-${cellKey(arrow.to)}`,
              from: cellId(arrow.from),
              to: cellId(arrow.to),
              directed: true,
              state: 'active',
            } as const,
          ]
        : []),
      ...(row && waiting ? waitingRow(row, waiting, new Set(joined.map(cellKey)), cols) : []),
    ],
    meta: {
      problem,
      gridRows: open.length,
      gridCols: cols,
      ...(row ? { rowSpace: row } : {}),
      ...(row && waiting ? { rows: row } : {}),
      // For the sandbox's stat strip.
      size: openCells(open).length,
      ...(model.answer === undefined ? {} : { answer: answerText(problem, model.answer) }),
      ...(model.path ? { path: model.path.map(cellText).join(', ') } : {}),
    },
  };
}

const countText = (n: number) => (n === 1 ? '1 cell' : `${n} cells`);

/**
 * Screen-reader summary of a grid (F-1105). At rest it reads the map, row by row. While a search
 * runs, reading every cell at every step would bury the change, so it says where the search is,
 * how far it has got and what's waiting: "Grid of 5 rows and 6 columns. Current: (1, 2) with 3.
 * Reached: 4 cells. Queue: 1,3 2,2."
 */
export function describeGrid(scene: Scene): string {
  const meta = scene.meta ?? {};
  const names = cellNames(meta.problem as GridProblem);
  const cells = scene.elements.flatMap((element) =>
    element.kind === 'cell' && element.slot.type === 'grid'
      ? [{ ...element, row: element.slot.row, col: element.slot.col }]
      : [],
  );
  const row = String(meta.rows ?? '');
  const waiting = scene.elements.flatMap((element) =>
    element.kind === 'cell' && element.slot.type === 'row' ? [element.value] : [],
  );
  const inState = (...wanted: ElementState[]) =>
    cells.filter(({ state }) => wanted.includes(state));
  const current = inState('active');
  const reached = inState('visited', 'found', 'active').filter(({ value }) => /\d/.test(value));
  const missed = inState('error');
  const resting = cells.every(({ state }) => state === 'default' || state === 'blocked');
  const lines = resting
    ? Array.from({ length: Number(meta.gridRows) }, (_, r) => {
        const words = cells
          .filter((cell) => cell.row === r)
          .map(({ state, value }) =>
            state === 'blocked'
              ? names.blocked.replace('a ', '')
              : value === 'S'
                ? 'start'
                : value === 'G'
                  ? 'goal'
                  : names.open,
          );
        return `Row ${r}: ${words.join(', ')}.`;
      })
    : [
        ...(current.length > 0
          ? [
              `Current: ${current
                .map(
                  (cell) =>
                    `${cellText(cell)}${/\d/.test(cell.value) ? ` with ${cell.value}` : ''}`,
                )
                .join(', ')}.`,
            ]
          : []),
        ...(reached.length > 0 ? [`Reached: ${countText(reached.length)}.`] : []),
        ...(missed.length > 0 ? [`Not reached: ${countText(missed.length)}.`] : []),
      ];
  return [
    `Grid of ${meta.gridRows} rows and ${meta.gridCols} columns.`,
    ...lines,
    ...(row === ''
      ? []
      : [`${row.charAt(0).toUpperCase()}${row.slice(1)}: ${waiting.join(' ') || 'empty'}.`]),
    ...(meta.path === undefined ? [] : [`Path: ${meta.path}.`]),
    ...(meta.answer === undefined ? [] : [`The answer is ${meta.answer}.`]),
  ].join(' ');
}
