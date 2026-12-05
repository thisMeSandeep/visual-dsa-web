/**
 * DP table scene → drawables (ALGORITHM-CATALOG §9 "dp-table"). Pure, so it's unit-tested.
 *
 *                     capacity               ← colTitle
 *   item (w, v)    0    1    2    3          ← rowTitle, then the column names
 *          none  [ 0]→[ 0]  [ 0]  [ 0]
 *                   ↘    ↓
 *      A (1, 1)  [ 0]  [ 1]  [  ]  [  ]
 *
 * Cells are cells in `grid` slots, cell-width × node-height, with dp-col-gap and dp-row-gap
 * between them: room for the arrows from the cells a value was worked out from (the scene's
 * edges). An arrow from the row above runs across the gap between the rows, from the bottom of
 * its cell to the top of the next; one from the cell to the left crosses the gap between them;
 * one from further along the same row dips below it on an arc (dp-arc), so it doesn't cross the
 * cells between. Row names sit to the left, right-aligned; column names above, centred. A gap's
 * margin on each side keeps borders off the canvas edge when the table is scaled to fit.
 */
import type { Scene, SceneElement } from '@/engine/core/types';
import type { VizSizes } from '@/theme';

import type { Drawable } from '../../canvas/types';

export type DpTableLayout = { drawables: Drawable[]; width: number; height: number };

type Cell = Extract<SceneElement, { kind: 'cell' }>;
type Edge = Extract<SceneElement, { kind: 'edge' }>;
type Box = { x: number; y: number; width: number; height: number };

const split = (value: number | string | undefined) =>
  value === undefined ? [] : String(value).split('|');

/** The two drawables of an arrow along a quadratic curve: the curve, and a head at its end. */
function arcArrow(id: string, from: Box, to: Box, depth: number, sizes: VizSizes): Drawable[] {
  const start = { x: from.x + from.width / 2, y: from.y + from.height };
  const end = { x: to.x + to.width / 2, y: to.y + to.height };
  const control = { x: (start.x + end.x) / 2, y: start.y + depth * 2 };
  // The curve's direction at its end points from the control point to the end.
  const length = Math.hypot(end.x - control.x, end.y - control.y) || 1;
  const back = sizes.arrowSize / length;
  return [
    {
      kind: 'path',
      id: `${id}-arc`,
      path: `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`,
      tone: 'signal',
      strokeWidth: 'normal',
    },
    {
      kind: 'line',
      id,
      x1: end.x - (end.x - control.x) * back,
      y1: end.y - (end.y - control.y) * back,
      x2: end.x,
      y2: end.y,
      tone: 'signal',
      arrow: true,
    },
  ];
}

/** An arrow from one cell to another, routed through the gaps between cells. */
function arrow(edge: Edge, from: Box, to: Box, sizes: VizSizes): Drawable[] {
  const fromRow = Math.round(from.y);
  const toRow = Math.round(to.y);
  const line = (x1: number, y1: number, x2: number, y2: number): Drawable[] => [
    { kind: 'line', id: edge.id, x1, y1, x2, y2, tone: 'signal', arrow: true },
  ];
  if (fromRow === toRow) {
    const step = sizes.cellWidth + sizes.dpColGap;
    const across = Math.round(Math.abs(to.x - from.x) / step);
    if (across > 1) return arcArrow(edge.id, from, to, sizes.dpArc, sizes);
    const y = from.y + from.height / 2;
    return from.x < to.x
      ? line(from.x + from.width, y, to.x, y)
      : line(from.x, y, to.x + to.width, y);
  }
  // From a row above: bottom middle to top middle, across the gap between the rows.
  return line(from.x + from.width / 2, from.y + from.height, to.x + to.width / 2, to.y);
}

export function layoutDpTable(scene: Scene, sizes: VizSizes): DpTableLayout {
  const meta = scene.meta ?? {};
  const rows = split(meta.rows);
  const columns = split(meta.columns);
  const rowTitle = meta.rowTitle === undefined ? undefined : String(meta.rowTitle);
  const colTitle = meta.colTitle === undefined ? undefined : String(meta.colTitle);

  const charWidth = (font: number) => font * sizes.monoAdvance;
  const headerWidth = Math.max(
    0,
    ...rows.map((name) => name.length * charWidth(sizes.fontLabel)),
    (rowTitle?.length ?? 0) * charWidth(sizes.fontIndex),
  );
  // A gap's margin each side, so cell borders and row names never touch the canvas edge.
  const left = sizes.gap + headerWidth + sizes.labelGap * 2;
  const colStep = sizes.cellWidth + sizes.dpColGap;
  const rowStep = sizes.nodeHeight + sizes.dpRowGap;
  const titleLine = colTitle === undefined ? 0 : sizes.fontLabel + sizes.labelGap * 2;
  const headerLine = sizes.fontIndex + sizes.labelGap * 2;
  const top = titleLine + headerLine;
  const tableWidth = columns.length * colStep - sizes.dpColGap;

  const box = (row: number, col: number): Box => ({
    x: left + col * colStep,
    y: top + row * rowStep,
    width: sizes.cellWidth,
    height: sizes.nodeHeight,
  });

  const drawables: Drawable[] = [];
  if (colTitle !== undefined) {
    drawables.push({
      kind: 'text',
      id: 'dp-col-title',
      x: left + tableWidth / 2,
      y: titleLine / 2,
      text: colTitle,
      font: 'label',
      tone: 'muted',
      align: 'center',
    });
  }
  if (rowTitle !== undefined) {
    drawables.push({
      kind: 'text',
      id: 'dp-row-title',
      x: left - sizes.labelGap * 2,
      y: titleLine + headerLine / 2,
      text: rowTitle,
      font: 'index',
      tone: 'muted',
      align: 'right',
    });
  }
  columns.forEach((name, col) => {
    drawables.push({
      kind: 'text',
      id: `dp-col-${col}`,
      x: box(0, col).x + sizes.cellWidth / 2,
      y: titleLine + headerLine / 2,
      text: name,
      font: 'index',
      tone: 'muted',
      align: 'center',
    });
  });
  rows.forEach((name, row) => {
    drawables.push({
      kind: 'text',
      id: `dp-row-${row}`,
      x: left - sizes.labelGap * 2,
      y: box(row, 0).y + sizes.nodeHeight / 2,
      text: name,
      font: 'label',
      tone: 'ink-2',
      align: 'right',
    });
  });

  const boxes = new Map<string, Box>();
  for (const cell of scene.elements.filter((e): e is Cell => e.kind === 'cell')) {
    if (cell.slot.type !== 'grid') continue;
    const place = box(cell.slot.row, cell.slot.col);
    boxes.set(cell.id, place);
    drawables.push({ kind: 'box', id: cell.id, ...place, state: cell.state, value: cell.value });
  }

  // Arrows go on top of the cells, so the arcs show where they pass under a row.
  for (const edge of scene.elements.filter((e): e is Edge => e.kind === 'edge')) {
    const from = boxes.get(edge.from);
    const to = boxes.get(edge.to);
    if (from && to) drawables.push(...arrow(edge, from, to, sizes));
  }

  const height = top + rows.length * rowStep - sizes.dpRowGap + sizes.dpArc;
  return { drawables, width: left + tableWidth + sizes.gap, height };
}
