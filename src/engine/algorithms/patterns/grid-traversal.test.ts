import { describe, expect, it } from 'vitest';
import { config } from '@/config';

import { createRng } from '../../core/rng';
import type { Step } from '../../core/types';
import {
  cellKey,
  createGrid,
  neighbours,
  openCells,
  sameCell,
  type Cell,
  type GridModel,
  type GridProblem,
} from './grid-model';
import { traceGrid, type GridBrush } from './grid-traversal';

const { rows: rowLimits, cols: colLimits } = config.patterns.grid;

const run = (problem: GridProblem, rows: string[]) => traceGrid(createGrid(problem, rows));
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine);
const keys = (steps: readonly Step[]) =>
  steps.map((step) => ('key' in step.caption ? step.caption.key : ''));
const cell = (step: Step, row: number, col: number) => {
  const found = step.scene.elements.find((element) => element.id === `cell-${row}-${col}`);
  if (found?.kind !== 'cell') throw new Error(`No cell ${row}, ${col}`);
  return found;
};
/** The row under the grid, as its cells read. */
const waiting = (step: Step) =>
  step.scene.elements.flatMap((e) => (e.kind === 'cell' && e.slot.type === 'row' ? [e.value] : []));
/** The numbers on the grid, row by row: '' for none. */
const numbers = (step: Step, model: GridModel) =>
  model.open.map((line, row) => line.map((_, col) => cell(step, row, col).value).join(' '));

/**
 * The same answers the slow way: lower every cell's distance from its neighbours until nothing
 * changes. No queue and no order, so it can't share a mistake with the searches.
 */
function distances(model: GridModel, starts: readonly Cell[]): Map<string, number> {
  const best = new Map(starts.map((start) => [cellKey(start), 0]));
  for (let changed = true; changed;) {
    changed = false;
    for (const at of openCells(model.open)) {
      for (const near of neighbours(model.open, at)) {
        const through = (best.get(cellKey(near)) ?? Infinity) + 1;
        if (through < (best.get(cellKey(at)) ?? Infinity)) {
          best.set(cellKey(at), through);
          changed = true;
        }
      }
    }
  }
  return best;
}

/** Random grids, the same every run: mostly open, with a start and a goal in different cells. */
const samples = Array.from({ length: 150 }, (_, seed) => {
  const rng = createRng(seed + 1);
  const height = rng.int(rowLimits.min, rowLimits.max);
  const width = rng.int(colLimits.min, colLimits.max);
  const walls = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => (rng.int(1, 10) <= 3 ? '#' : '.')),
  );
  const spot = () => rng.int(0, height * width - 1);
  const start = spot();
  const goal = (start + 1 + rng.int(0, height * width - 2)) % (height * width);
  const second = spot();
  const draw = (marks: Record<number, string>) =>
    walls.map((line, row) => line.map((char, col) => marks[row * width + col] ?? char).join(''));
  return {
    fill: draw({ [start]: 'S' }),
    islands: draw({}),
    maze: draw({ [goal]: 'G', [start]: 'S' }),
    spread: draw({ [second]: 'S', [start]: 'S' }),
  };
});

describe('createGrid', () => {
  it('reads walls, starts and the goal', () => {
    const model = createGrid('maze', ['S.#.', '...G']);
    expect(model.open).toEqual([
      [true, true, false, true],
      [true, true, true, true],
    ]);
    expect(model.starts).toEqual([{ row: 0, col: 0 }]);
    expect(model.goal).toEqual({ row: 1, col: 3 });
  });

  it('refuses a grid that can’t be drawn, or lacks what its problem needs', () => {
    expect(() => createGrid('islands', [])).toThrow(RangeError);
    expect(() => createGrid('islands', Array(rowLimits.max + 1).fill('....'))).toThrow(/rows/);
    expect(() => createGrid('islands', ['.'.repeat(colLimits.max + 1)])).toThrow(/cells/);
    expect(() => createGrid('islands', ['....', '...'])).toThrow(/same number/);
    expect(() => createGrid('islands', ['..x.'])).toThrow(/"x"/);
    expect(() => createGrid('fill', ['....'])).toThrow(/1 start/);
    expect(() => createGrid('islands', ['S...'])).toThrow(/0 start/);
    expect(() => createGrid('maze', ['S...'])).toThrow(/goal/);
    expect(() => createGrid('spread', ['S..G'])).toThrow(/goal/);
  });
});

describe('the grid as a graph', () => {
  it('links each open cell to the open ones beside it, once, and keeps the links', () => {
    const { trace, model } = traceGrid(createGrid('plain', ['..#.', '....']), { type: 'links' });
    const edges = (step: Step) => step.scene.elements.filter((e) => e.kind === 'edge');
    expect(edges(trace.steps[0]!)).toHaveLength(0);
    // Across: (0,0)-(0,1) and three in the second row. Down: columns 0, 1 and 3.
    expect(edges(trace.steps[1]!)).toHaveLength(7);
    expect(model.links).toBe(true);
  });

  it('tries up, right, down and left: off the grid, blocked or open', () => {
    const grid = createGrid('plain', ['...#', '....']);
    const { trace, model } = traceGrid(grid, { type: 'neighbours', cell: { row: 0, col: 2 } });
    expect(lines(trace.steps)).toEqual([
      'near-dirs',
      'near-off',
      'near-blocked',
      'near-add',
      'near-add',
      'near-done',
    ]);
    expect(trace.result).toBe(2);
    expect(model).toBe(grid);
    expect(() => traceGrid(grid, { type: 'neighbours', cell: { row: 2, col: 0 } })).toThrow(
      RangeError,
    );
  });
});

describe('flood fill', () => {
  it('goes as deep as it can, then back to the last call with a direction left', () => {
    const { trace, model } = run('fill', ['.S.#', '#...', '..#.']);
    expect(numbers(trace.steps.at(-1)!, model)).toEqual(['9 1 2 ', ' 6 3 4', '8 7  5']);
    const back = trace.steps.find((step) => step.codeLine === 'fill-back')!;
    expect(back.caption).toMatchObject({ params: { from: '(2, 3)', cell: '(1, 2)' } });
    expect(waiting(back)).toEqual(['0,1', '0,2', '1,2']);
  });

  it('fills exactly what can be reached, once each', () => {
    for (const { fill } of samples) {
      const { trace, model } = run('fill', fill);
      const reached = distances(model, model.starts);
      expect(new Set(Object.keys(model.marks))).toEqual(new Set(reached.keys()));
      const order = Object.values(model.marks).map(({ text }) => Number(text));
      expect(order.sort((a, b) => a - b)).toEqual(order.map((_, i) => i + 1));
      expect(trace.result).toBe(reached.size);
    }
  });

  it('keeps the newest calls in view when the stack is deeper than the grid is wide', () => {
    const { steps } = run('fill', ['S...', '###.', '....']).trace;
    expect(waiting(steps[3]!)).toEqual(['0,0', '0,1', '0,2', '0,3']);
    expect(waiting(steps[5]!)).toEqual(['+3', '0,3', '1,3', '2,3']);
  });
});

describe('count islands', () => {
  it('gives each island a number, and skips land already counted', () => {
    const { trace, model } = run('islands', ['..#.', '.#..', '#.##']);
    expect(trace.result).toBe(3);
    expect(numbers(trace.steps.at(-1)!, model)).toEqual(['1 1  2', '1  2 2', ' 3  ']);
    expect(keys(trace.steps)).toContain('grid.isl.skip');
  });

  it('counts the groups no path joins, whatever the grid', () => {
    for (const { islands } of samples) {
      const { trace, model } = run('islands', islands);
      const left = new Set(openCells(model.open).map(cellKey));
      let groups = 0;
      for (const at of openCells(model.open)) {
        if (!left.has(cellKey(at))) continue;
        groups++;
        for (const key of distances(model, [at]).keys()) left.delete(key);
      }
      expect(trace.result).toBe(groups);
    }
  });

  it('finds none in all water', () => {
    const { trace } = run('islands', ['####']);
    expect(trace.result).toBe(0);
    expect(trace.steps.at(-1)!.scene.meta).toMatchObject({ answer: 0 });
  });
});

describe('shortest path', () => {
  it('writes distances in queue order, and stops at the goal', () => {
    const { trace, model } = run('maze', ['S....', '.###.', '..#..', '#.G.#']);
    expect(trace.result).toBe(5);
    expect(model.path!.map(cellKey)).toEqual(['0-0', '1-0', '2-0', '2-1', '3-1', '3-2']);
    const end = trace.steps.at(-1)!;
    expect(end.scene.meta).toMatchObject({ answer: 5 });
    expect(cell(end, 3, 2)).toMatchObject({ value: '5', detail: 'G', state: 'found' });
    expect(cell(end, 0, 1).state).toBe('visited');
    // The long way round was never finished.
    expect(cell(end, 3, 3).value).toBe('');
  });

  it('agrees with the slow way, and its path is made of real steps', () => {
    for (const { maze } of samples) {
      const { trace, model } = run('maze', maze);
      const best = distances(model, model.starts).get(cellKey(model.goal!));
      expect(trace.result).toBe(best ?? -1);
      if (best === undefined) {
        expect(model.path).toBeUndefined();
        continue;
      }
      const path = model.path!;
      expect(path).toHaveLength(best + 1);
      expect(sameCell(path[0]!, model.starts[0]!)).toBe(true);
      expect(sameCell(path.at(-1)!, model.goal!)).toBe(true);
      path.slice(1).forEach((at, i) => {
        expect(neighbours(model.open, path[i]!).some((near) => sameCell(near, at))).toBe(true);
      });
    }
  });

  it('says when there is no way through', () => {
    const { trace } = run('maze', ['S.#G']);
    const end = trace.steps.at(-1)!;
    expect(trace.result).toBe(-1);
    expect(end.scene.meta).toMatchObject({ answer: 'no path' });
    expect(cell(end, 0, 3).state).toBe('error');
  });

  it('counts what doesn’t fit at the back of the queue', () => {
    const { steps } = run('maze', ['....', '.S..', '....', '...G']).trace;
    const long = steps.map(waiting).find((row) => row.at(-1)?.startsWith('+'))!;
    expect(long).toHaveLength(4);
    const { a11y } = steps.find((step) => waiting(step).at(-1)?.startsWith('+'))!;
    expect(a11y).toContain(`Queue: ${long.join(' ')}.`);
  });
});

describe('spreading from many starts', () => {
  it('spreads one minute per step, from every start at once', () => {
    const { trace } = run('spread', ['S.....', '.....S']);
    expect(trace.result).toBe(3);
    expect(lines(trace.steps)).toEqual([
      'spread-start',
      'spread-add',
      'spread-add',
      'spread-add',
      'spread-done',
    ]);
    expect(waiting(trace.steps[1]!)).toEqual(['0,1', '1,0', '0,5', '1,4']);
  });

  it('writes each cell’s distance from its nearest start', () => {
    for (const { spread } of samples) {
      const { trace, model } = run('spread', spread);
      const best = distances(model, model.starts);
      for (const [key, { text }] of Object.entries(model.marks)) {
        expect(Number(text)).toBe(best.get(key));
      }
      const all = best.size === openCells(model.open).length;
      expect(trace.result).toBe(all ? Math.max(...best.values()) : -1);
    }
  });

  it('marks what is never reached, and copes with no starts or nothing but starts', () => {
    const missed = run('spread', ['S.#.']).trace;
    expect(cell(missed.steps.at(-1)!, 0, 3).state).toBe('error');
    expect(missed.steps.at(-1)!.scene.meta).toMatchObject({ answer: 'never' });
    expect(run('spread', ['....']).trace.result).toBe(-1);
    expect(run('spread', ['####']).trace.result).toBe(0);
    expect(run('spread', ['SSSS']).trace.result).toBe(0);
  });
});

describe('painting', () => {
  const paint = (model: GridModel, brush: GridBrush, row: number, col: number) =>
    traceGrid(model, { type: 'paint', brush, cell: { row, col } });

  it('turns walls on and off, clearing the last answer', () => {
    const solved = run('fill', ['S..#']).model;
    const { model, trace } = paint(solved, 'wall', 0, 1);
    expect(model.open[0]).toEqual([true, false, true, false]);
    expect(model.marks).toEqual({});
    expect(model.answer).toBeUndefined();
    expect(trace.steps).toHaveLength(1);
    expect(paint(model, 'wall', 0, 1).model.open[0]).toEqual([true, true, true, false]);
  });

  it('moves the start and the goal, opening a wall under them', () => {
    const maze = createGrid('maze', ['S.#G']);
    const moved = paint(maze, 'start', 0, 2).model;
    expect(moved.starts).toEqual([{ row: 0, col: 2 }]);
    expect(moved.open[0]![2]).toBe(true);
    expect(paint(maze, 'goal', 0, 1).model.goal).toEqual({ row: 0, col: 1 });
  });

  it('keeps the start and goal open and apart: the model is untouched, so there’s no Undo', () => {
    const maze = run('maze', ['S..G']).model;
    for (const [brush, col] of [
      ['wall', 0],
      ['wall', 3],
      ['start', 3],
      ['goal', 0],
    ] as const) {
      const refused = paint(maze, brush, 0, col);
      expect(refused.model).toBe(maze);
      expect(refused.trace.error?.code).toBe('grid.taken');
    }
    expect(paint(maze, 'start', 0, 0).model).toBe(maze);
    expect(paint(maze, 'start', 0, 0).trace.error).toBeUndefined();
  });

  it('adds and removes any number of starts to spread from', () => {
    const none = createGrid('spread', ['..#.']);
    const one = paint(none, 'start', 0, 2).model;
    expect(one.starts).toHaveLength(1);
    expect(one.open[0]![2]).toBe(true);
    expect(paint(one, 'start', 0, 2).model.starts).toEqual([]);
    expect(paint(one, 'wall', 0, 2).model).toMatchObject({ starts: [], open: none.open });
  });
});

describe('describeGrid', () => {
  it('reads the map at rest, then where the search is', () => {
    const { steps } = run('maze', ['S.#.', '...G']).trace;
    expect(steps[1]!.a11y).toBe(
      'Grid of 2 rows and 4 columns. Current: (0, 0) with 0. Reached: 3 cells. Queue: 0,1 1,0.',
    );
    const edited = traceGrid(createGrid('islands', ['.#..']), { type: 'solve' }).trace.steps[0]!;
    expect(edited.a11y).toBe('Grid of 1 rows and 4 columns. Row 0: land, water, land, land.');
  });
});
