/**
 * Grid scene → drawables (docs/patterns.md PT-14). Pure, so it's unit-tested.
 *
 *        0    1    2    3     ← column numbers
 *   0  [ 2 ][ 1 ][ 0 ][###]
 *   1  [ 3 ][###][ 1 ][###]   ← a blocked cell is solid
 *   2  [   ][###][ 2 ][ 3 ]
 *
 *   queue                     ← the row under it, if the problem has one (rows.ts)
 *   [1,0][2,2]
 *
 * Cells are cells in `grid` slots: grid-cell squares, grid-gap apart, with row and column numbers
 * along the edges. The row's cells are the same size, so they line up under the columns. Edges
 * run over the cells: from centre to centre for the grid's links, and from a cell's centre to the
 * edge of the next one for a step's arrow. Meta `rowSpace` names the row to keep room for while
 * it isn't drawn, and `cursor` ("row-col") the cell the keyboard is on in the sandbox's editor.
 */
import type { Scene, SceneElement } from '@/engine/core/types';
import type { VizSizes } from '@/theme';

import type { Drawable } from '../../canvas/types';
import { measureRows } from '../rows';

export type GridLayout = { drawables: Drawable[]; width: number; height: number };

type Edge = Extract<SceneElement, { kind: 'edge' }>;
type Point = { x: number; y: number };

/** Where the grid's top-left cell goes, and how far it is from one cell to the next. */
const gridOrigin = (sizes: VizSizes) => {
  const edge = sizes.gap + sizes.fontIndex * sizes.monoAdvance + sizes.labelGap * 2;
  return {
    left: edge,
    top: sizes.gap + sizes.fontIndex + sizes.labelGap,
    step: sizes.gridCell + sizes.gridGap,
  };
};

/**
 * The cell at a point on the drawing, or undefined off the grid. The gap between two cells belongs
 * to the nearer one, so no press on the grid is lost.
 */
export function gridCellAt(
  { x, y }: Point,
  { rows, cols }: { rows: number; cols: number },
  sizes: VizSizes,
): { row: number; col: number } | undefined {
  const { left, top, step } = gridOrigin(sizes);
  const col = Math.floor((x - left + sizes.gridGap / 2) / step);
  const row = Math.floor((y - top + sizes.gridGap / 2) / step);
  return row >= 0 && row < rows && col >= 0 && col < cols ? { row, col } : undefined;
}

/** A cell's centre on the drawing. */
export function gridCellCentre({ row, col }: { row: number; col: number }, sizes: VizSizes): Point {
  const { left, top, step } = gridOrigin(sizes);
  return { x: left + col * step + sizes.gridCell / 2, y: top + row * step + sizes.gridCell / 2 };
}

/** A rounded square outline around a cell, in the middle of the gap. */
function cursorPath(centre: Point, sizes: VizSizes): string {
  const half = (sizes.gridCell + sizes.gridGap) / 2;
  const r = sizes.radius + sizes.gridGap / 2;
  const [x1, y1, x2, y2] = [centre.x - half, centre.y - half, centre.x + half, centre.y + half];
  return [
    `M ${x1 + r} ${y1} L ${x2 - r} ${y1} Q ${x2} ${y1} ${x2} ${y1 + r}`,
    `L ${x2} ${y2 - r} Q ${x2} ${y2} ${x2 - r} ${y2}`,
    `L ${x1 + r} ${y2} Q ${x1} ${y2} ${x1} ${y2 - r}`,
    `L ${x1} ${y1 + r} Q ${x1} ${y1} ${x1 + r} ${y1}`,
  ].join(' ');
}

export function layoutGrid(scene: Scene, sizes: VizSizes): GridLayout {
  const meta = scene.meta ?? {};
  const rows = Number(meta.gridRows ?? 0);
  const cols = Number(meta.gridCols ?? 0);
  const { left, top, step } = gridOrigin(sizes);
  const right = left + cols * step - sizes.gridGap;
  const bottom = top + rows * step - sizes.gridGap;
  const centre = (row: number, col: number) => gridCellCentre({ row, col }, sizes);

  const number = (id: string, value: number, { x, y }: Point): Drawable => ({
    kind: 'text',
    id,
    x,
    y,
    text: String(value),
    font: 'index',
    tone: 'muted',
    align: 'center',
  });
  const drawables: Drawable[] = [
    ...Array.from({ length: cols }, (_, col) =>
      number(`grid-col-${col}`, col, {
        x: centre(0, col).x,
        y: sizes.gap + sizes.fontIndex / 2,
      }),
    ),
    ...Array.from({ length: rows }, (_, row) =>
      number(`grid-row-${row}`, row, {
        x: sizes.gap + (sizes.fontIndex * sizes.monoAdvance) / 2,
        y: centre(row, 0).y,
      }),
    ),
  ];

  const centres = new Map<string, Point>();
  for (const element of scene.elements) {
    if (element.kind !== 'cell' || element.slot.type !== 'grid') continue;
    const { row, col } = element.slot;
    centres.set(element.id, centre(row, col));
    drawables.push({
      kind: 'box',
      id: element.id,
      x: left + col * step,
      y: top + row * step,
      width: sizes.gridCell,
      height: sizes.gridCell,
      state: element.state,
      value: element.value,
      ...(element.detail === undefined ? {} : { detail: element.detail }),
    });
  }

  const edges = scene.elements.filter((e): e is Edge => e.kind === 'edge');
  for (const edge of edges) {
    const from = centres.get(edge.from);
    const to = centres.get(edge.to);
    if (!from || !to) continue;
    // An arrow stops at the edge of the cell it points at, so it doesn't cover what's inside.
    const short = edge.directed ? sizes.gridCell / 2 : 0;
    drawables.push({
      kind: 'line',
      id: edge.id,
      x1: from.x,
      y1: from.y,
      x2: to.x - Math.sign(to.x - from.x) * short,
      y2: to.y - Math.sign(to.y - from.y) * short,
      tone: edge.state === 'default' ? 'edge' : 'signal',
      arrow: edge.directed,
    });
  }

  const cursor = /^(\d+)-(\d+)$/.exec(String(meta.cursor ?? ''));
  if (cursor) {
    drawables.push({
      kind: 'path',
      id: 'grid-cursor',
      path: cursorPath(centre(Number(cursor[1]), Number(cursor[2])), sizes),
      tone: 'ink',
      strokeWidth: 'active',
    });
  }

  // The row's cells are grid cells: same size, same gap.
  const rowSizes = {
    ...sizes,
    cellWidth: sizes.gridCell,
    nodeHeight: sizes.gridCell,
    gap: sizes.gridGap,
  };
  const row = meta.rows ?? meta.rowSpace;
  const block =
    row === undefined
      ? undefined
      : measureRows({ ...scene, meta: { ...meta, rows: row } }, rowSizes, cols);
  const rowTop = bottom + sizes.levelGap;
  if (block && meta.rows !== undefined) drawables.push(...block.draw(left, rowTop));

  return {
    drawables,
    width: right + sizes.gap,
    height: (block ? rowTop + block.height : bottom) + sizes.gap,
  };
}
