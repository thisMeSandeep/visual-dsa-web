import { describe, it, expect } from 'vitest';
import type { Scene } from '@/engine/core/types';
import { createGraph, graphToScene } from '@/engine/structures/graph';

import type { BoxDrawable, Drawable, LineDrawable, TextDrawable } from '../../canvas/types';
import { SIZES } from '../../sizes.fixture';
import { BOARD_ID, boardToCanvas, canvasToBoard, isOnBoard, layoutGraph, weightId } from './layout';

const byId = <T extends Drawable>(drawables: Drawable[], id: string) =>
  drawables.find((d) => d.id === id) as T | undefined;
const centre = (box: BoxDrawable) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

const GRAPH = createGraph({
  nodes: { A: [0, 0], B: [1, 0], C: [0.5, 1] },
  edges: ['A-B:4', 'B-C:2'],
  weighted: true,
});

describe('layoutGraph', () => {
  it('puts nodes at their place on a fixed board, inset so they stay on it', () => {
    const { drawables, width, height } = layoutGraph(graphToScene(GRAPH), SIZES);
    expect({ width, height }).toEqual({ width: SIZES.graphWidth, height: SIZES.graphHeight });
    const a = byId<BoxDrawable>(drawables, 'node-0')!;
    const b = byId<BoxDrawable>(drawables, 'node-1')!;
    expect(a).toMatchObject({ x: 0, y: 0, round: true, value: 'A' });
    expect(b.x + b.width).toBe(SIZES.graphWidth);
    // The same board whatever the graph holds, so adding a node never rescales the drawing.
    expect(layoutGraph(graphToScene(createGraph()), SIZES).width).toBe(width);
  });

  it('runs edges from circle to circle, with the weight beside the middle', () => {
    const { drawables } = layoutGraph(graphToScene(GRAPH), SIZES);
    const edge = byId<LineDrawable>(drawables, 'edge-0')!;
    const a = centre(byId<BoxDrawable>(drawables, 'node-0')!);
    expect(edge.x1 - a.x).toBeCloseTo(SIZES.nodeHeight / 2);
    expect(edge.arrow).toBe(false);
    const weight = byId<TextDrawable>(drawables, weightId('edge-0'))!;
    expect(weight.text).toBe('4');
    // A horizontal edge's weight sits above it.
    expect(weight.y).toBeLessThan(edge.y1);
    expect(weight.x).toBeCloseTo((edge.x1 + edge.x2) / 2);
  });

  it('draws arrowheads when directed, and parts two edges between the same pair', () => {
    const graph = createGraph({
      nodes: { A: [0, 0], B: [1, 0] },
      edges: ['A-B', 'B-A'],
      directed: true,
    });
    const { drawables } = layoutGraph(graphToScene(graph), SIZES);
    const there = byId<LineDrawable>(drawables, 'edge-0')!;
    const back = byId<LineDrawable>(drawables, 'edge-1')!;
    expect(there.arrow && back.arrow).toBe(true);
    expect(there.y1).not.toBe(back.y1);
    expect(Math.abs(there.y1 - back.y1)).toBeCloseTo(2 * SIZES.linkOffset);
  });

  it('puts nodes without a place round a circle', () => {
    const scene: Scene = {
      renderer: 'graph',
      elements: ['A', 'B', 'C', 'D'].map((label) => ({
        kind: 'cell' as const,
        id: label,
        value: label,
        state: 'default' as const,
        slot: { type: 'node' as const },
      })),
    };
    const boxes = layoutGraph(scene, SIZES).drawables as BoxDrawable[];
    const top = centre(boxes[0]!);
    expect(top.x).toBeCloseTo(SIZES.graphWidth / 2);
    expect(top.y).toBeLessThan(centre(boxes[2]!).y);
  });

  it('outlines the board for the editor, and maps taps back onto it', () => {
    const scene = { ...graphToScene(GRAPH), meta: { ...graphToScene(GRAPH).meta, board: 'yes' } };
    expect(byId(layoutGraph(scene, SIZES).drawables, BOARD_ID)).toBeDefined();
    expect(byId(layoutGraph(graphToScene(GRAPH), SIZES).drawables, BOARD_ID)).toBeUndefined();
    const point = { x: 0.3, y: 0.7 };
    const back = canvasToBoard(boardToCanvas(point, SIZES), SIZES);
    expect(back.x).toBeCloseTo(0.3);
    expect(back.y).toBeCloseTo(0.7);
    expect(canvasToBoard({ x: -50, y: 9999 }, SIZES)).toEqual({ x: 0, y: 1 });
    expect(isOnBoard({ x: 10, y: 10 }, SIZES)).toBe(true);
    expect(isOnBoard({ x: 10, y: SIZES.graphHeight + 1 }, SIZES)).toBe(false);
  });

  it('draws rows under the board, from its left edge, with room for every node', () => {
    const scene = graphToScene(GRAPH, {
      rows: [
        { label: 'visit order', cells: [{ id: 'order-a', value: 'A' }] },
        { label: 'queue', cells: [{ id: 'queue-b', value: 'B', state: 'new' }] },
      ],
    });
    const { drawables, height } = layoutGraph(scene, SIZES);
    const a = byId<BoxDrawable>(drawables, 'node-0')!;
    // Row cells are not graph nodes: the board stays where it was.
    expect(a).toMatchObject({ x: 0, y: 0 });
    const order = byId<BoxDrawable>(drawables, 'order-a')!;
    const queued = byId<BoxDrawable>(drawables, 'queue-b')!;
    expect(order.x).toBe(0);
    expect(order.y).toBeGreaterThan(SIZES.graphHeight);
    expect(queued.y).toBeGreaterThan(order.y);
    expect(queued.state).toBe('new');
    expect(byId<TextDrawable>(drawables, 'row-label-queue')?.text).toBe('queue');
    expect(height).toBeGreaterThan(SIZES.graphHeight + SIZES.sceneGap);
  });

  it('draws a table beside its labels, with column names over it', () => {
    const scene = graphToScene(GRAPH, {
      table: {
        rows: [
          {
            label: 'A',
            cells: [
              { id: 'm-a-a', value: '0' },
              { id: 'm-a-b', value: '1' },
            ],
          },
          {
            label: 'B',
            cells: [
              { id: 'm-b-a', value: '1' },
              { id: 'm-b-b', value: '0' },
            ],
          },
        ],
        columns: ['A', 'B'],
      },
    });
    const { drawables } = layoutGraph(scene, SIZES);
    const first = byId<BoxDrawable>(drawables, 'm-a-a')!;
    const below = byId<BoxDrawable>(drawables, 'm-b-a')!;
    const label = byId<TextDrawable>(drawables, 'table-label-B')!;
    const column = byId<TextDrawable>(drawables, 'table-column-B')!;
    // Labels sit left of their row, rows close together, columns over their cells.
    expect(label.x).toBeLessThan(first.x);
    expect(label.y).toBeCloseTo(below.y + below.height / 2);
    expect(below.y - first.y).toBe(SIZES.nodeHeight + SIZES.gap);
    expect(column.x).toBeCloseTo(byId<BoxDrawable>(drawables, 'm-a-b')!.x + SIZES.cellWidth / 2);
    expect(column.y).toBeLessThan(first.y);
    expect(first.y).toBeGreaterThan(SIZES.graphHeight);
  });

  it('puts a table beside the board when asked, with rows still under the board', () => {
    const scene = graphToScene(GRAPH, {
      table: {
        rows: [{ label: 'A', cells: [{ id: 'dist-a', value: '0' }] }],
        columns: ['dist'],
        beside: true,
      },
      rows: [{ label: 'queue', cells: [{ id: 'pq-0', value: 'A', detail: '0' }] }],
    });
    const { drawables, width } = layoutGraph(scene, SIZES);
    const cell = byId<BoxDrawable>(drawables, 'dist-a')!;
    expect(cell.x).toBeGreaterThan(SIZES.graphWidth);
    expect(cell.y).toBeLessThan(SIZES.graphHeight);
    expect(width).toBeGreaterThanOrEqual(cell.x + cell.width);
    const entry = byId<BoxDrawable>(drawables, 'pq-0')!;
    expect(entry).toMatchObject({ x: 0, detail: '0' });
    expect(entry.y).toBeGreaterThan(SIZES.graphHeight);
    // The board stays at the origin.
    expect(byId<BoxDrawable>(drawables, 'node-0')).toMatchObject({ x: 0, y: 0 });
  });

  it('puts rows under a tall table beside the board too, when asked', () => {
    const rows = 'ABCDEFGH'.split('').map((label) => ({
      label,
      cells: [{ id: `group-${label}`, value: label }],
    }));
    const scene = graphToScene(GRAPH, {
      table: { rows, columns: ['group'], beside: true, rowsBelow: true },
      rows: [{ label: 'by weight', cells: [{ id: 'sorted-0', value: 'B–C', detail: '2' }] }],
    });
    const { drawables, height } = layoutGraph(scene, SIZES);
    const lastGroup = byId<BoxDrawable>(drawables, 'group-H')!;
    const entry = byId<BoxDrawable>(drawables, 'sorted-0')!;
    expect(lastGroup.y + lastGroup.height).toBeGreaterThan(SIZES.graphHeight);
    expect(entry.y).toBeGreaterThan(lastGroup.y + lastGroup.height);
    expect(height).toBeGreaterThanOrEqual(entry.y + entry.height);
  });

  it('writes a node’s detail line under its label', () => {
    const scene = graphToScene(GRAPH, { details: { 'node-0': '2' } });
    expect(byId<BoxDrawable>(layoutGraph(scene, SIZES).drawables, 'node-0')?.detail).toBe('2');
  });
});
