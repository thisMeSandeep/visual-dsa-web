import { describe, it, expect } from 'vitest';

import {
  createKnapsack,
  createStairs,
  dpToScene,
  traceKnapsack,
  traceStairs,
} from '@/engine/algorithms/dynamic-programming';
import type { Step } from '@/engine/core/types';

import type { Drawable } from '../../canvas/types';
import { SIZES } from '../../sizes.fixture';
import { layoutDpTable } from './layout';

type Box = Extract<Drawable, { kind: 'box' }>;
type Line = Extract<Drawable, { kind: 'line' }>;

const boxes = (drawables: Drawable[]) => drawables.filter((d): d is Box => d.kind === 'box');
const byId = (drawables: Drawable[], id: string) => drawables.find((d) => d.id === id);
const lineStep = (steps: readonly Step[], line: string) =>
  steps.find((step) => step.codeLine === line)!;

describe('layoutDpTable', () => {
  it('draws a box per cell in rows and columns, with names on both sides', () => {
    const { drawables, width, height } = layoutDpTable(dpToScene(createStairs(4)), SIZES);
    const cells = boxes(drawables);
    expect(cells).toHaveLength(2 * 5);
    const first = byId(drawables, 'cell-0-0') as Box;
    const next = byId(drawables, 'cell-0-1') as Box;
    const below = byId(drawables, 'cell-1-0') as Box;
    expect(next.x - first.x).toBe(SIZES.cellWidth + SIZES.dpColGap);
    expect(below.y - first.y).toBe(SIZES.nodeHeight + SIZES.dpRowGap);
    expect(byId(drawables, 'dp-col-4')).toMatchObject({ kind: 'text', text: '4' });
    expect(byId(drawables, 'dp-row-1')).toMatchObject({ kind: 'text', text: 'times' });
    // Everything fits in the drawing.
    for (const cell of cells) {
      expect(cell.x).toBeGreaterThanOrEqual(0);
      expect(cell.x + cell.width + SIZES.gap).toBeLessThanOrEqual(width);
      expect(cell.y + cell.height).toBeLessThanOrEqual(height);
    }
  });

  it('keeps row names clear of the first column', () => {
    const scene = dpToScene(createKnapsack([{ weight: 3, value: 40 }], 4));
    const { drawables } = layoutDpTable(scene, SIZES);
    const name = byId(drawables, 'dp-row-1');
    const first = byId(drawables, 'cell-1-0') as Box;
    expect(name).toMatchObject({ align: 'right', text: 'A (3, 40)' });
    expect((name as { x: number }).x).toBeLessThan(first.x);
    const advance = SIZES.fontLabel * SIZES.monoAdvance;
    expect((name as { x: number }).x - 'A (3, 40)'.length * advance).toBeGreaterThanOrEqual(
      SIZES.gap,
    );
  });

  it('runs an arrow from the cell to the left across the gap between them', () => {
    const { trace } = traceStairs(createStairs(4), { type: 'tabulate' });
    const { drawables } = layoutDpTable(lineStep(trace.steps, 'table-fill').scene, SIZES);
    const left = byId(drawables, 'cell-0-1') as Box;
    const here = byId(drawables, 'cell-0-2') as Box;
    const arrow = byId(drawables, 'arrow-cell-0-1-cell-0-2') as Line;
    expect(arrow).toMatchObject({ kind: 'line', arrow: true });
    expect(arrow.x1).toBe(left.x + left.width);
    expect(arrow.x2).toBe(here.x);
  });

  it('dips an arrow from further along the row under the cells between', () => {
    const { trace } = traceStairs(createStairs(4), { type: 'tabulate' });
    const { drawables } = layoutDpTable(lineStep(trace.steps, 'table-fill').scene, SIZES);
    const arc = byId(drawables, 'arrow-cell-0-0-cell-0-2-arc');
    expect(arc).toMatchObject({ kind: 'path' });
    const head = byId(drawables, 'arrow-cell-0-0-cell-0-2') as Line;
    const here = byId(drawables, 'cell-0-2') as Box;
    expect(head.y2).toBe(here.y + here.height);
    expect(head.x2).toBe(here.x + here.width / 2);
  });

  it('runs an arrow from the row above from its bottom to the top of the cell', () => {
    const items = [{ weight: 2, value: 3 }];
    const { trace } = traceKnapsack(createKnapsack(items, 3), { type: 'solve' });
    const { drawables } = layoutDpTable(lineStep(trace.steps, 'ks-best').scene, SIZES);
    const above = byId(drawables, 'cell-0-2') as Box;
    const rest = byId(drawables, 'cell-0-0') as Box;
    const here = byId(drawables, 'cell-1-2') as Box;
    expect(byId(drawables, 'arrow-cell-0-2-cell-1-2')).toMatchObject({
      x1: above.x + above.width / 2,
      y1: above.y + above.height,
      y2: here.y,
    });
    // The diagonal arrow from the leftover capacity slants across the gap.
    expect(byId(drawables, 'arrow-cell-0-0-cell-1-2')).toMatchObject({
      x1: rest.x + rest.width / 2,
      x2: here.x + here.width / 2,
    });
  });
});
