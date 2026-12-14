/**
 * Grid traversal (docs/patterns.md PT-14): a grid is a graph whose edges you work out instead of
 * storing, so the two graph searches run on it as they are.
 *
 * - links, neighbours: the grid as a graph, and the checks before stepping to the next cell.
 * - fill: depth-first from one start, numbering cells in the order they're filled.
 * - islands: read every cell; each piece of land not seen yet is a new island, filled at once.
 * - maze: breadth-first from the start, writing each cell's distance in it, then back along the
 *   numbers for the path.
 * - spread: breadth-first with every start in the queue from the beginning, a minute per round.
 * - paint: the sandbox editor's one change: a wall, a start or the goal.
 *
 * Code line ids (grid-traversal sample): near-dirs, near-off, near-blocked, near-add, near-done;
 * fill-mark, fill-next, fill-back; isl-start, isl-skip, isl-new, isl-fill, isl-done; maze-start,
 * maze-take, maze-found, maze-add, maze-none; spread-start, spread-add, spread-done. Caption keys:
 * the `grid.*` keys in content/captions.ts.
 */
import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Trace } from '../../core/types';
import {
  cellKey,
  cellNames,
  cellText,
  clearedGrid,
  describeGrid,
  DIRECTIONS,
  gridToScene,
  isOpen,
  neighbours,
  onGrid,
  openCells,
  sameCell,
  type Cell,
  type GridAnnotations,
  type GridMark,
  type GridModel,
} from './grid-model';

/** What a press on the sandbox's grid puts in a cell. */
export type GridBrush = 'wall' | 'start' | 'goal';

export type GridOperation =
  | { type: 'links' }
  | { type: 'neighbours'; cell: Cell }
  /** The model's own problem. */
  | { type: 'solve' }
  | { type: 'paint'; cell: Cell; brush: GridBrush };

type GridTracer = Tracer<GridModel, GridAnnotations>;

/** "1 step", "2 steps". */
const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? '' : 's'}`;

const allAs = (cells: readonly Cell[], state: ElementState) =>
  Object.fromEntries(cells.map((cell) => [cellKey(cell), state]));

/** Writes `text` in each cell, for this step and the ones after it. */
function mark(t: GridTracer, cells: readonly Cell[], text: string, state: ElementState): void {
  const added = cells.map((cell): [string, GridMark] => [cellKey(cell), { text, state }]);
  t.update((model) => ({ ...model, marks: { ...model.marks, ...Object.fromEntries(added) } }));
  t.count('writes', cells.length);
}

/** Every cell with a number turns green: the search is over. */
function markFound(t: GridTracer): void {
  t.update((model) => ({
    ...model,
    marks: Object.fromEntries(
      Object.entries(model.marks).map(([key, { text }]) => [key, { text, state: 'found' }]),
    ),
  }));
}

const finish = (t: GridTracer, answer: number) => t.update((model) => ({ ...model, answer }));

/** The neighbours of a cell that aren't in `seen` yet, counting each one looked at. */
function unseen(t: GridTracer, cell: Cell, seen: ReadonlySet<string>): Cell[] {
  t.count('reads', DIRECTIONS.length);
  return neighbours(t.model.open, cell).filter((next) => !seen.has(cellKey(next)));
}

/* The grid as a graph ----------------------------------------------------------------------------- */

function links(t: GridTracer): undefined {
  t.step({
    caption: { key: 'grid.links.cells' },
    annotations: { states: allAs(openCells(t.model.open), 'visited') },
  });
  t.update((model) => ({ ...model, links: true }));
  t.step({ caption: { key: 'grid.links.edges' } });
  return undefined;
}

function checkNeighbours(t: GridTracer, cell: Cell): number {
  const { open } = t.model;
  const from = cellText(cell);
  const found: Cell[] = [];
  const look = (): GridAnnotations['states'] => ({
    ...allAs(found, 'visited'),
    [cellKey(cell)]: 'active',
  });
  t.step({
    line: 'near-dirs',
    caption: { key: 'grid.near.start', params: { cell: from } },
    annotations: { states: look() },
  });
  for (const direction of DIRECTIONS) {
    const next = { row: cell.row + direction.row, col: cell.col + direction.col };
    const params = { dir: direction.name[0]!.toUpperCase() + direction.name.slice(1) };
    t.count('comparisons');
    if (!onGrid(open, next)) {
      t.step({
        line: 'near-off',
        caption: { key: 'grid.near.off', params: { ...params, to: cellText(next) } },
        annotations: { states: look() },
      });
      continue;
    }
    const isNeighbour = isOpen(open, next);
    t.count('reads');
    if (isNeighbour) found.push(next);
    t.step({
      line: isNeighbour ? 'near-add' : 'near-blocked',
      caption: {
        key: isNeighbour ? 'grid.near.open' : 'grid.near.wall',
        params: { ...params, to: cellText(next) },
      },
      annotations: { states: look(), arrow: { from: cell, to: next } },
    });
  }
  t.step({
    line: 'near-done',
    caption: {
      key: 'grid.near.done',
      params: { cell: from, neighbours: count(found.length, 'neighbour') },
    },
    annotations: { states: { ...allAs(found, 'found'), [cellKey(cell)]: 'active' } },
  });
  return found.length;
}

/* Flood fill -------------------------------------------------------------------------------------- */

/** A cell being filled, and the calls waiting for it: the cells on the way to it from the start. */
type Visit = { cell: Cell; calls: readonly Cell[] };

/** The order a recursive fill reaches cells in. */
function fillOrder(t: GridTracer, start: Cell, seen: Set<string>): Visit[] {
  const visits: Visit[] = [];
  const fill = (cell: Cell, calls: readonly Cell[]) => {
    seen.add(cellKey(cell));
    visits.push({ cell, calls });
    t.count('reads', DIRECTIONS.length);
    for (const next of neighbours(t.model.open, cell)) {
      if (!seen.has(cellKey(next))) fill(next, [...calls, cell]);
    }
  };
  fill(start, []);
  return visits;
}

const directionOf = (from: Cell, to: Cell) =>
  DIRECTIONS.find((d) => from.row + d.row === to.row && from.col + d.col === to.col)!.name;

function fill(t: GridTracer): number {
  const visits = fillOrder(t, t.model.starts[0]!, new Set());
  visits.forEach(({ cell, calls }, i) => {
    const caller = calls.at(-1);
    const last = visits[i - 1]?.cell;
    // The last cell was a dead end: its call, and those with nothing left to try, are over.
    if (caller && last && !sameCell(caller, last)) {
      t.step({
        line: 'fill-back',
        caption: {
          key: 'grid.fill.back',
          params: { from: cellText(last), cell: cellText(caller) },
        },
        annotations: { states: { [cellKey(caller)]: 'active' }, waiting: calls },
        vars: { filled: i },
      });
    }
    mark(t, [cell], String(i + 1), 'visited');
    t.step({
      line: caller ? 'fill-next' : 'fill-mark',
      caption: caller
        ? {
            key: 'grid.fill.visit',
            params: { cell: cellText(cell), dir: directionOf(caller, cell) },
          }
        : { key: 'grid.fill.start', params: { cell: cellText(cell) } },
      annotations: {
        states: { [cellKey(cell)]: 'active' },
        waiting: [...calls, cell],
        joined: [cell],
      },
      vars: { filled: i + 1 },
    });
  });

  markFound(t);
  finish(t, visits.length);
  t.step({
    line: 'fill-back',
    caption: { key: 'grid.fill.done', params: { cells: count(visits.length, 'cell') } },
    annotations: { waiting: [] },
    vars: { filled: visits.length },
  });
  return visits.length;
}

/* Count islands ----------------------------------------------------------------------------------- */

function islands(t: GridTracer): number {
  const land = openCells(t.model.open);
  const seen = new Set<string>();
  let islandCount = 0;
  t.step({
    line: 'isl-start',
    caption: { key: 'grid.isl.start' },
    vars: { islands: 0 },
  });
  // Reading water is quick and dull, so only land gets a step, and only the first piece already
  // counted between one new island and the next.
  let skipped = false;
  for (const cell of land) {
    const key = cellKey(cell);
    if (seen.has(key)) {
      if (!skipped) {
        t.step({
          line: 'isl-skip',
          caption: {
            key: 'grid.isl.skip',
            params: { cell: cellText(cell), island: t.model.marks[key]!.text },
          },
          annotations: { states: { [key]: 'active' } },
          vars: { islands: islandCount },
        });
      }
      skipped = true;
      continue;
    }
    islandCount++;
    skipped = false;
    t.step({
      line: 'isl-new',
      caption: { key: 'grid.isl.new', params: { cell: cellText(cell), island: islandCount } },
      annotations: { states: { [key]: 'active' } },
      vars: { islands: islandCount },
    });
    const whole = fillOrder(t, cell, seen).map((visit) => visit.cell);
    mark(t, whole, String(islandCount), 'visited');
    t.step({
      line: 'isl-fill',
      caption: {
        key: 'grid.isl.fill',
        params: { cell: cellText(cell), island: islandCount, cells: count(whole.length, 'cell') },
      },
      annotations: { states: allAs(whole, 'active') },
      vars: { islands: islandCount },
    });
  }

  markFound(t);
  finish(t, islandCount);
  t.step({
    line: 'isl-done',
    caption: {
      key: islandCount === 0 ? 'grid.isl.none' : 'grid.isl.done',
      params: { islands: count(islandCount, 'island') },
    },
    vars: { islands: islandCount },
  });
  return islandCount;
}

/* Shortest path in a maze ------------------------------------------------------------------------- */

function maze(t: GridTracer): number {
  const start = t.model.starts[0]!;
  const goal = t.model.goal!;
  const seen = new Set([cellKey(start)]);
  const cameFrom = new Map<string, Cell>();
  const distance = new Map([[cellKey(start), 0]]);
  let queue: readonly Cell[] = [start];
  mark(t, [start], '0', 'visited');
  t.step({
    line: 'maze-start',
    caption: { key: 'grid.maze.start', params: { cell: cellText(start) } },
    annotations: { states: { [cellKey(start)]: 'active' }, waiting: queue, joined: [start] },
  });

  while (queue.length > 0) {
    const cell = queue[0]!;
    const steps = distance.get(cellKey(cell))!;
    const states = { [cellKey(cell)]: 'active' } as const;
    queue = queue.slice(1);
    if (sameCell(cell, goal)) {
      t.step({
        line: 'maze-found',
        caption: {
          key: 'grid.maze.found',
          params: { cell: cellText(cell), steps: count(steps, 'step') },
        },
        annotations: { states, waiting: queue },
        vars: { steps },
      });
      const path = [goal];
      for (let at = cameFrom.get(cellKey(goal)); at; at = cameFrom.get(cellKey(at)))
        path.unshift(at);
      t.step({
        line: 'maze-found',
        caption: { key: 'grid.maze.path' },
        annotations: { states: allAs(path, 'active'), waiting: queue },
        vars: { steps },
      });
      finish(t, steps);
      t.update((model) => ({
        ...model,
        path,
        marks: {
          ...model.marks,
          ...Object.fromEntries(
            path.map((on) => [
              cellKey(on),
              { text: model.marks[cellKey(on)]!.text, state: 'found' as const },
            ]),
          ),
        },
      }));
      t.step({
        line: 'maze-found',
        caption: { key: 'grid.maze.done', params: { steps: count(steps, 'step') } },
        annotations: { waiting: queue },
        vars: { steps },
      });
      return steps;
    }
    const next = unseen(t, cell, seen);
    for (const found of next) {
      seen.add(cellKey(found));
      cameFrom.set(cellKey(found), cell);
      distance.set(cellKey(found), steps + 1);
    }
    queue = [...queue, ...next];
    if (next.length > 0) mark(t, next, String(steps + 1), 'visited');
    t.step({
      line: next.length > 0 ? 'maze-add' : 'maze-take',
      caption: {
        key: next.length > 0 ? 'grid.maze.visit' : 'grid.maze.visit.none',
        params: {
          cell: cellText(cell),
          list: next.map(cellText).join(', '),
          steps: count(steps + 1, 'step'),
        },
      },
      annotations: { states, waiting: queue, joined: next },
      vars: { steps },
    });
  }

  finish(t, -1);
  t.step({
    line: 'maze-none',
    caption: { key: 'grid.maze.none' },
    annotations: { states: { [cellKey(goal)]: 'error' }, waiting: [] },
  });
  return -1;
}

/* Spreading from many starts ---------------------------------------------------------------------- */

function spread(t: GridTracer): number {
  const { open, starts } = t.model;
  const cells = openCells(open);
  if (starts.length === 0) {
    const answer = cells.length === 0 ? 0 : -1;
    finish(t, answer);
    t.step({ line: 'spread-done', caption: { key: 'grid.spread.none' } });
    return answer;
  }

  const seen = new Set(starts.map(cellKey));
  let wave: readonly Cell[] = starts;
  let minutes = 0;
  mark(t, starts, '0', 'visited');
  t.step({
    line: 'spread-start',
    caption: {
      key: starts.length === 1 ? 'grid.spread.start.one' : 'grid.spread.start',
      params: { starts: starts.length },
    },
    annotations: { states: allAs(starts, 'active'), waiting: starts, joined: starts },
    vars: { minutes },
  });
  for (;;) {
    const next: Cell[] = [];
    for (const cell of wave) {
      for (const found of unseen(t, cell, seen)) {
        seen.add(cellKey(found));
        next.push(found);
      }
    }
    if (next.length === 0) break;
    minutes++;
    wave = next;
    mark(t, next, String(minutes), 'visited');
    t.step({
      line: 'spread-add',
      caption: {
        key: 'grid.spread.wave',
        params: { minute: minutes, cells: count(next.length, 'cell') },
      },
      annotations: { states: allAs(next, 'active'), waiting: next, joined: next },
      vars: { minutes },
    });
  }

  const missed = cells.filter((cell) => !seen.has(cellKey(cell)));
  const answer = missed.length > 0 ? -1 : minutes;
  if (missed.length === 0) markFound(t);
  finish(t, answer);
  t.step({
    line: 'spread-done',
    caption: {
      key:
        missed.length > 0
          ? 'grid.spread.missed'
          : minutes === 0
            ? 'grid.spread.done.zero'
            : 'grid.spread.done',
      params: { minute: minutes, cells: count(missed.length, 'cell') },
    },
    annotations: { states: allAs(missed, 'error'), waiting: [] },
    vars: { minutes },
  });
  return answer;
}

/* The editor --------------------------------------------------------------------------------------- */

/**
 * One change to the grid. A fill or maze always keeps its start (and goal), so a wall can't go on
 * one, and neither can the other; that's refused with the reason, and nothing changes. A changed
 * cell isn't highlighted: the learner just pressed it, and has to see what it is now.
 */
function paint(t: GridTracer, cell: Cell, brush: GridBrush): undefined {
  const { problem, open, starts, goal } = t.model;
  const names = cellNames(problem);
  const isStart = starts.some((start) => sameCell(start, cell));
  const isGoal = goal !== undefined && sameCell(goal, cell);
  const say = (key: string, params: Record<string, string> = {}) =>
    t.step({ caption: { key, params: { cell: cellText(cell), ...params } } });
  const setOpen = (value: boolean) =>
    open.map((line, row) =>
      row === cell.row ? line.map((was, col) => (col === cell.col ? value : was)) : line,
    );

  const taken =
    isGoal && brush !== 'goal'
      ? 'goal'
      : isStart && brush !== 'start' && problem !== 'spread'
        ? 'start'
        : undefined;
  if (taken) {
    t.fail(
      'grid.taken',
      { key: 'grid.edit.taken', params: { cell: cellText(cell), what: taken } },
      { annotations: { states: { [cellKey(cell)]: 'error' } } },
    );
    return undefined;
  }
  // Pressing the start with the start brush (or the goal with the goal's) leaves it where it is.
  if ((brush === 'start' && isStart && problem !== 'spread') || (brush === 'goal' && isGoal)) {
    say('grid.edit.already', { what: brush });
    return undefined;
  }

  const others = starts.filter((start) => !sameCell(start, cell));
  if (brush === 'wall') {
    const value = !isOpen(open, cell);
    t.update((model) => ({ ...clearedGrid(model), open: setOpen(value), starts: others }));
    say('grid.edit.wall', { what: value ? names.open : names.blocked });
  } else if (brush === 'goal') {
    t.update((model) => ({ ...clearedGrid(model), open: setOpen(true), goal: cell }));
    say('grid.edit.moved', { what: 'goal' });
  } else if (problem === 'spread') {
    t.update((model) => ({
      ...clearedGrid(model),
      open: setOpen(true),
      starts: isStart ? others : [...others, cell],
    }));
    say(isStart ? 'grid.edit.start.off' : 'grid.edit.start.on');
  } else {
    t.update((model) => ({ ...clearedGrid(model), open: setOpen(true), starts: [cell] }));
    say('grid.edit.moved', { what: 'start' });
  }
  return undefined;
}

/* ------------------------------------------------------------------------------------------------- */

/** Runs one operation on a grid: the trace to play, and the model it leaves. */
export function traceGrid(
  model: GridModel,
  operation: GridOperation = { type: 'solve' },
): { trace: Trace<number | undefined>; model: GridModel } {
  const cell = 'cell' in operation ? operation.cell : undefined;
  if (cell && !onGrid(model.open, cell)) {
    throw new RangeError(`There is no cell ${cellText(cell)} on this grid`);
  }
  const { problem } = model;
  return runTrace(
    {
      operation: `grid.${operation.type === 'solve' ? problem : operation.type}`,
      // A run starts afresh. An edit clears the grid itself, once it isn't refused.
      model: operation.type === 'solve' ? clearedGrid(model) : model,
      toScene: gridToScene,
      describe: describeGrid,
    },
    (t): number | undefined => {
      switch (operation.type) {
        case 'links':
          return links(t);
        case 'neighbours':
          return checkNeighbours(t, operation.cell);
        case 'paint':
          return paint(t, operation.cell, operation.brush);
        case 'solve':
          return { plain: links, fill, islands, maze, spread }[problem](t);
      }
    },
  );
}
