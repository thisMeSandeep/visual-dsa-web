/**
 * Graph scene → drawables (VISUAL-SPEC §7 "Graph"). Pure, so it's unit-tested.
 *
 *      (A) ───── 4 ───── (B)
 *       │  ↘               │        nodes at their place on a fixed board; edges from circle to
 *       2     (C) ──→ (D)  1        circle, with an arrowhead when directed and the weight to
 *       │                  │        one side of the middle when weighted
 *      (E) ─────────────── (F)
 *
 * The board has a fixed size (--viz-graph-width × --viz-graph-height), so adding or moving a
 * node never rescales the drawing. Nodes without a place (a `node` slot) go round a circle. Two
 * directed edges between the same nodes, one each way, sit either side of the line between them.
 * A node's detail line (a distance, a degree) sits under its label.
 *
 * A table (../rows.ts) holds the adjacency list or matrix under the board, or Dijkstra's
 * distances beside it (meta tableSide: 'right'). Stacked rows under the board (and under a table
 * there, or under a table beside it with meta rowsBelowTable) hold a search's visit order and
 * queue or stack, or Kruskal's sorted edges. All start at the board's left edge or to
 * its right, so the board always sits at the drawing's origin and the editor's taps map to it the
 * same way whatever else is drawn.
 */
import type { ElementState, Scene, SceneElement } from '@/engine/core/types';
import type { ColorToken, VizSizes } from '@/theme';

import type { Drawable } from '../../canvas/types';
import { roundedRect } from '../paths';
import { measureRows, measureTable } from '../rows';
import { treeNodeWidth } from '../tree/layout';

export type GraphLayout = { drawables: Drawable[]; width: number; height: number };

export const BOARD_ID = 'graph-board';
export const weightId = (edgeId: string) => `${edgeId}-weight`;

const EDGE_TONES: Partial<Record<ElementState, ColorToken>> = {
  active: 'signal',
  new: 'primary',
  visited: 'primary',
  found: 'success',
  error: 'danger',
  dimmed: 'line',
};

type Cell = Extract<SceneElement, { kind: 'cell' }>;
type Edge = Extract<SceneElement, { kind: 'edge' }>;
type Point = { x: number; y: number };

/** Where a board point (0 to 1 each way) is drawn: inset so a node there stays on the board. */
export function boardToCanvas({ x, y }: Point, sizes: VizSizes): Point {
  const r = sizes.nodeHeight / 2;
  return { x: r + x * (sizes.graphWidth - 2 * r), y: r + y * (sizes.graphHeight - 2 * r) };
}

/** Whether a point on the drawing is on the board (not, say, on the rows under it). */
export function isOnBoard({ x, y }: Point, sizes: VizSizes): boolean {
  return x >= 0 && x <= sizes.graphWidth && y >= 0 && y <= sizes.graphHeight;
}

/** The board point under a point on the drawing, clamped to the board (the editor's taps). */
export function canvasToBoard({ x, y }: Point, sizes: VizSizes): Point {
  const r = sizes.nodeHeight / 2;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  return {
    x: clamp((x - r) / (sizes.graphWidth - 2 * r)),
    y: clamp((y - r) / (sizes.graphHeight - 2 * r)),
  };
}

export function layoutGraph(scene: Scene, sizes: VizSizes): GraphLayout {
  const meta = scene.meta ?? {};
  const w = sizes.graphWidth;
  const h = sizes.graphHeight;
  const r = sizes.nodeHeight / 2;

  // Graph nodes: every cell but the rows' (laid out under the board).
  const cells = scene.elements.filter((e): e is Cell => e.kind === 'cell' && e.slot.type !== 'row');
  // Nodes with no place go evenly round a circle, the first at the top.
  const unplaced = cells.filter((cell) => cell.slot.type !== 'point');
  const centreOf = (cell: Cell): Point => {
    if (cell.slot.type === 'point') return boardToCanvas(cell.slot, sizes);
    const k = unplaced.indexOf(cell);
    const angle = -Math.PI / 2 + (2 * Math.PI * k) / Math.max(unplaced.length, 1);
    const radius = Math.min(w, h) / 2 - r;
    return { x: w / 2 + radius * Math.cos(angle), y: h / 2 + radius * Math.sin(angle) };
  };
  const centres = new Map(cells.map((cell) => [cell.id, centreOf(cell)]));

  const nodes: Drawable[] = cells.map((cell) => {
    const centre = centres.get(cell.id)!;
    const width = treeNodeWidth(cell, sizes);
    return {
      kind: 'box',
      id: cell.id,
      x: centre.x - width / 2,
      y: centre.y - sizes.nodeHeight / 2,
      width,
      height: sizes.nodeHeight,
      state: cell.state,
      value: cell.value,
      round: true,
      ...(cell.detail === undefined ? {} : { detail: cell.detail }),
    };
  });

  const edgeElements = scene.elements.filter((e): e is Edge => e.kind === 'edge');
  const twoWay = (edge: Edge) =>
    edge.directed &&
    edgeElements.some(
      (other) => other !== edge && other.from === edge.to && other.to === edge.from,
    );
  const edges: Drawable[] = edgeElements.flatMap((edge): Drawable[] => {
    const a = centres.get(edge.from);
    const b = centres.get(edge.to);
    if (!a || !b) return [];
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const ux = (b.x - a.x) / length;
    const uy = (b.y - a.y) / length;
    // The left-hand normal of a → b: one-way edges stay on the centre line, two-way pairs part.
    const nx = uy;
    const ny = -ux;
    const shift = twoWay(edge) ? sizes.linkOffset : 0;
    const start = { x: a.x + ux * r + nx * shift, y: a.y + uy * r + ny * shift };
    const end = { x: b.x - ux * r + nx * shift, y: b.y - uy * r + ny * shift };
    const tone = EDGE_TONES[edge.state] ?? 'edge';
    const line: Drawable = {
      kind: 'line',
      id: edge.id,
      x1: start.x,
      y1: start.y,
      x2: end.x,
      y2: end.y,
      tone,
      arrow: edge.directed,
    };
    if (edge.weight === undefined) return [line];
    // The weight sits beside the middle of the line, on the side facing up (or left), so it
    // reads the same whichever way round the edge was drawn.
    const side = ny < 0 || (ny === 0 && nx < 0) ? 1 : -1;
    const away = sizes.weightOffset + shift;
    return [
      line,
      {
        kind: 'text',
        id: weightId(edge.id),
        x: (start.x + end.x) / 2 + nx * away * side,
        y: (start.y + end.y) / 2 + ny * away * side,
        text: edge.weight,
        font: 'index',
        tone: edge.state === 'default' ? 'ink-2' : edge.state === 'error' ? 'danger' : 'signal-ink',
        align: 'center',
      },
    ];
  });

  // The editor outlines the board, so the learner can see where nodes can go.
  const board: Drawable[] =
    meta.board === 'yes'
      ? [
          {
            kind: 'path',
            id: BOARD_ID,
            path: roundedRect(0, 0, w, h, sizes.radius),
            tone: meta.container === 'error' ? 'danger' : 'line',
            strokeWidth: 'normal',
          },
        ]
      : [];

  // Rows keep room for every node, so a queue or the visit order never resizes the drawing.
  const table = measureTable(scene, sizes, cells.length);
  const beside = table !== undefined && meta.tableSide === 'right';
  const tableLeft = beside ? w + sizes.sceneGap : 0;
  const tableTop = beside ? 0 : h + sizes.sceneGap;
  const below = !table
    ? h
    : !beside
      ? tableTop + table.height
      : meta.rowsBelowTable === 'yes'
        ? Math.max(h, tableTop + table.height)
        : h;
  const rowsBlock = measureRows(scene, sizes, cells.length);
  const rowsTop = below + sizes.sceneGap;
  const rows = [
    ...(table?.draw(tableLeft, tableTop) ?? []),
    ...(rowsBlock?.draw(0, rowsTop) ?? []),
  ];

  return {
    drawables: [...board, ...edges, ...nodes, ...rows],
    width: Math.max(w, rowsBlock?.width ?? 0, table ? tableLeft + table.width : 0),
    height: Math.max(
      rowsBlock ? rowsTop + rowsBlock.height : below,
      table && beside ? tableTop + table.height : 0,
    ),
  };
}
