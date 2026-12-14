import { describe, expect, it } from 'vitest';

import { createGrid, gridToScene, traceGrid } from '@/engine/algorithms/patterns';

import type { Drawable } from '../../canvas/types';
import { SIZES } from '../../sizes.fixture';
import { gridCellAt, gridCellCentre, layoutGrid } from './layout';

type Of<K extends Drawable['kind']> = Extract<Drawable, { kind: K }>;

const byId = <K extends Drawable['kind']>(drawables: Drawable[], id: string, _kind: K) =>
  drawables.find((d) => d.id === id) as Of<K>;
const STEP = SIZES.gridCell + SIZES.gridGap;

describe('layoutGrid', () => {
  it('draws a square per cell, by row and column, with numbered edges', () => {
    const { drawables } = layoutGrid(gridToScene(createGrid('islands', ['..#.', '#...'])), SIZES);
    const first = byId(drawables, 'cell-0-0', 'box');
    const other = byId(drawables, 'cell-1-2', 'box');
    expect(drawables.filter((d) => d.kind === 'box')).toHaveLength(8);
    expect([first.width, first.height]).toEqual([SIZES.gridCell, SIZES.gridCell]);
    expect([other.x - first.x, other.y - first.y]).toEqual([2 * STEP, STEP]);
    expect(byId(drawables, 'cell-0-2', 'box').state).toBe('blocked');
    expect(byId(drawables, 'grid-col-3', 'text')).toMatchObject({
      text: '3',
      x: first.x + 3 * STEP + SIZES.gridCell / 2,
    });
    expect(byId(drawables, 'grid-row-1', 'text').y).toBe(other.y + SIZES.gridCell / 2);
  });

  it('lines the queue up under the columns', () => {
    const { steps } = traceGrid(createGrid('maze', ['S...', '...G'])).trace;
    const { drawables } = layoutGrid(steps[1]!.scene, SIZES);
    expect(byId(drawables, 'row-label-queue', 'text').text).toBe('queue');
    const waiting = byId(drawables, 'waiting-1-0', 'box');
    expect(waiting.value).toBe('1,0');
    expect(waiting.x).toBe(byId(drawables, 'cell-0-1', 'box').x);
    expect(waiting.y).toBeGreaterThan(byId(drawables, 'cell-1-0', 'box').y + SIZES.gridCell);
  });

  it('never changes size, from the grid at rest to the end of a search', () => {
    for (const [problem, rows] of [
      ['fill', ['S.....', '.....#', '......']],
      ['maze', ['S.....', '......', '.....G']],
      ['spread', ['S.....', '......', '.....S']],
    ] as const) {
      const model = createGrid(problem, rows);
      const scenes = [gridToScene(model), ...traceGrid(model).trace.steps.map((s) => s.scene)];
      const sizes = scenes.map((scene) => {
        const { width, height, drawables } = layoutGrid(scene, SIZES);
        for (const d of drawables) {
          if (d.kind !== 'box') continue;
          expect(d.x + d.width).toBeLessThanOrEqual(width);
          expect(d.y + d.height).toBeLessThanOrEqual(height);
        }
        return `${width}×${height}`;
      });
      expect(new Set(sizes).size).toBe(1);
    }
    // The room is kept, but the row isn't named until there's a search.
    const rest = layoutGrid(gridToScene(createGrid('fill', ['S...'])), SIZES).drawables;
    expect(rest.some((d) => d.id.startsWith('row-label'))).toBe(false);
  });

  it('joins centres with links, and stops an arrow at the next cell’s edge', () => {
    const grid = createGrid('plain', ['....', '.#..']);
    const linked = layoutGrid(traceGrid(grid, { type: 'links' }).trace.steps[1]!.scene, SIZES);
    const link = byId(linked.drawables, 'link-0-0-0-1', 'line');
    expect(link).toMatchObject({ arrow: false, tone: 'edge' });
    expect(link.x2 - link.x1).toBe(STEP);
    const look = traceGrid(grid, { type: 'neighbours', cell: { row: 0, col: 1 } }).trace.steps;
    const down = layoutGrid(look[3]!.scene, SIZES).drawables;
    const arrow = byId(down, 'step-1-1', 'line');
    expect(arrow).toMatchObject({ arrow: true, tone: 'signal', x1: arrow.x2 });
    expect(arrow.y2).toBe(byId(down, 'cell-1-1', 'box').y);
  });

  it('outlines the cell the keyboard is on', () => {
    const scene = gridToScene(createGrid('islands', ['....']));
    const at = (cursor: string) =>
      byId(
        layoutGrid({ ...scene, meta: { ...scene.meta, cursor } }, SIZES).drawables,
        'grid-cursor',
        'path',
      );
    expect(at('0-2').path).not.toBe(at('0-1').path);
    expect(layoutGrid(scene, SIZES).drawables.some((d) => d.id === 'grid-cursor')).toBe(false);
  });
});

describe('gridCellAt', () => {
  const size = { rows: 3, cols: 4 };

  it('finds the cell under a point, giving the gap to the nearer one', () => {
    const centre = gridCellCentre({ row: 1, col: 2 }, SIZES);
    const half = SIZES.gridCell / 2;
    expect(gridCellAt(centre, size, SIZES)).toEqual({ row: 1, col: 2 });
    expect(gridCellAt({ ...centre, x: centre.x + half + 1 }, size, SIZES)).toEqual({
      row: 1,
      col: 2,
    });
    expect(gridCellAt({ ...centre, x: centre.x + half + 3 }, size, SIZES)).toEqual({
      row: 1,
      col: 3,
    });
  });

  it('finds nothing on the numbers, or on the queue under the grid', () => {
    const corner = gridCellCentre({ row: 0, col: 0 }, SIZES);
    expect(gridCellAt({ ...corner, x: 2 }, size, SIZES)).toBeUndefined();
    expect(gridCellAt({ ...corner, y: 2 }, size, SIZES)).toBeUndefined();
    const below = gridCellCentre({ row: 3, col: 0 }, SIZES);
    expect(gridCellAt(below, size, SIZES)).toBeUndefined();
  });
});
