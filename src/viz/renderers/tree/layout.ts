/**
 * Tree scene → drawables (VISUAL-SPEC §7 "Tree"). Pure, so it's unit-tested.
 *
 *            (8)
 *           /   \
 *        (3)     (10)
 *        / \  ↑      \
 *     (1) (6) cur    (14)      ← pointer labels, stacked under their node
 *
 * Nodes are cells in `tree-node` slots: the renderer works out where they go (tidy layout,
 * ./tidy.ts), so an engine only says who is whose child. Nodes are circles, widening into pills
 * for longer values. Edges come from the scene's `edge` elements, parent to child, and stop at
 * the circles, so a dimmed node doesn't show a line through it. Labelled rows under the tree
 * (../rows.ts) hold a traversal's visit order, queue or stack, or Top K's heap, numbers and
 * lists; a key → value table (Top K's counts) sits beside the tree and rows (meta tableSide:
 * 'right') or under them. Every node keeps its id as the tree changes shape, so an insert or a
 * rotation animates as nodes moving to their new places.
 *
 * A marker is what a recursive call on its node returned (Tree DFS Patterns). It sits beside the
 * edge up to the parent, on the outer side, because that's where the value goes; the root's sits
 * beside the root. Edges lean in towards the parent, so the outer side is always clear.
 *
 * Room is kept so the drawing doesn't move as a scene fills: rows for `rowRoom` cells (the tree's
 * size by default), the table for `tableRoom` keys, and the tree for the depth of a complete tree
 * of `treeRoom` nodes (a heap that grows to k), so the rows under it don't move down, and beside
 * every node for a marker of `markerRoom` characters. A forest (union-find's groups) keeps room
 * for `rootRoom` nodes side by side and `levelRoom` levels under its roots.
 */
import type { ElementState, Scene, SceneElement } from '@/engine/core/types';
import type { ColorToken, VizSizes } from '@/theme';

import type { Drawable } from '../../canvas/types';
import { measureRows, measureTable } from '../rows';
import { tidyLayout, type TidyNode, type TidyPlace } from './tidy';

export type TreeLayout = { drawables: Drawable[]; width: number; height: number };

export const EMPTY_TREE_ID = 'tree-empty';

const EDGE_TONES: Partial<Record<ElementState, ColorToken>> = {
  active: 'signal',
  new: 'primary',
  visited: 'primary',
  found: 'success',
  error: 'danger',
  dimmed: 'line',
};

/** A returned value is quiet once its caller has it: orange as it arrives, green for the answer. */
const MARKER_TONES: Partial<Record<ElementState, ColorToken>> = {
  new: 'signal-ink',
  found: 'success-ink',
};

type Cell = Extract<SceneElement, { kind: 'cell' }>;
type Edge = Extract<SceneElement, { kind: 'edge' }>;
type Pointer = Extract<SceneElement, { kind: 'pointer' }>;
type Marker = Extract<SceneElement, { kind: 'marker' }>;
type Box = { x: number; y: number; width: number; height: number };

/** A node is a circle unless its value (or detail line) needs more room. */
export function treeNodeWidth(cell: Pick<Cell, 'value' | 'detail'>, sizes: VizSizes): number {
  const valueWidth = cell.value.length * sizes.fontValue * sizes.monoAdvance;
  const detailWidth = (cell.detail?.length ?? 0) * sizes.fontDetail * sizes.monoAdvance;
  return Math.max(sizes.nodeHeight, Math.max(valueWidth, detailWidth) + 2 * sizes.treeNodePad);
}

export function layoutTree(scene: Scene, sizes: VizSizes): TreeLayout {
  const h = sizes.nodeHeight;
  const levelStep = h + sizes.treeLevelGap;
  const meta = scene.meta ?? {};

  const cells = scene.elements.filter(
    (e): e is Cell => e.kind === 'cell' && e.slot.type === 'tree-node',
  );
  const tidyNodes: TidyNode[] = cells.map((cell) => {
    const slot = cell.slot.type === 'tree-node' ? cell.slot : { index: 0 };
    return {
      id: cell.id,
      index: slot.index,
      width: treeNodeWidth(cell, sizes),
      ...('parent' in slot && slot.parent !== undefined ? { parent: slot.parent } : {}),
    };
  });
  const markerWidth = Number(meta.markerRoom ?? 0) * sizes.fontLabel * sizes.monoAdvance;
  const places = tidyLayout(tidyNodes, {
    binary: meta.kind === 'binary',
    gap: nodeGap(markerWidth, sizes),
  });

  // Rows under the tree (a traversal's visit order, queue or stack) keep room for every node,
  // or for `rowRoom` cells, so the drawing doesn't resize as they fill. The narrower of tree and
  // rows is centred.
  const rowsBlock = measureRows(scene, sizes, Number(meta.rowRoom ?? meta.size ?? 0));
  const table = measureTable(scene, sizes, 0, Number(meta.tableRoom ?? 0));
  const beside = table !== undefined && meta.tableSide === 'right';
  const rowsWidth = rowsBlock?.width ?? 0;
  const widths = new Map(tidyNodes.map((node) => [node.id, node.width]));
  // Room for a marker by every node, from the first step. `markersLeft` is how far the leftmost
  // one reaches past the tree's own left edge.
  const spots = markerWidth > 0 ? markerSpots(tidyNodes, places, sizes) : new Map<string, Spot>();
  const markersLeft = Math.max(
    0,
    ...[...spots.values()].map(({ x, align }) => (align === 'right' ? markerWidth - x : 0)),
  );
  const treeWidth =
    places.size === 0
      ? sizes.pointerLabelWidth
      : markersLeft +
        Math.max(
          ...[...places].map(([id, place]) => place.x + (widths.get(id) ?? 0) / 2),
          ...[...spots.values()].map(({ x, align }) => (align === 'left' ? x + markerWidth : 0)),
        );
  const rootRoom = Number(meta.rootRoom ?? 0);
  const rootsWidth = Math.max(0, rootRoom * (h + sizes.treeNodeGap) - sizes.treeNodeGap);
  const width = Math.max(treeWidth, rowsWidth, rootsWidth);
  const treeLeft = (width - treeWidth) / 2;
  const rowsLeft = (width - rowsWidth) / 2;

  const boxes = new Map<string, Box>();
  const nodes: Drawable[] = [];
  tidyNodes.forEach((node, i) => {
    const place = places.get(node.id);
    const cell = cells[i];
    if (!place || !cell) return;
    const box = {
      x: treeLeft + markersLeft + place.x - node.width / 2,
      y: place.depth * levelStep,
      width: node.width,
      height: h,
    };
    boxes.set(node.id, box);
    nodes.push({
      kind: 'box',
      id: cell.id,
      ...box,
      state: cell.state,
      value: cell.value,
      round: true,
      ...(cell.detail === undefined ? {} : { detail: cell.detail }),
    });
  });

  // Edges, drawn first so the nodes sit on top of their ends.
  const edges: Drawable[] = scene.elements
    .filter((e): e is Edge => e.kind === 'edge')
    .flatMap((edge): Drawable[] => {
      const from = boxes.get(edge.from);
      const to = boxes.get(edge.to);
      if (!from || !to) return [];
      const [start, end] = clipBetween(from, to);
      return [
        {
          kind: 'line',
          id: edge.id,
          x1: start.x,
          y1: start.y,
          x2: end.x,
          y2: end.y,
          tone: EDGE_TONES[edge.state] ?? 'edge',
          arrow: edge.directed,
          joins: { from: edge.from, to: edge.to },
        },
      ];
    });

  // Pointer labels under their node, in scene order, each with an up arrow. The space between a
  // node's two child edges is free, so a label fits there.
  const stacks = new Map<string, Pointer[]>();
  for (const pointer of scene.elements.filter((e): e is Pointer => e.kind === 'pointer')) {
    if (boxes.has(pointer.target)) {
      stacks.set(pointer.target, [...(stacks.get(pointer.target) ?? []), pointer]);
    }
  }
  const labelLine = sizes.fontLabel + sizes.labelGap;
  const labels: Drawable[] = [...stacks].flatMap(([target, stack]) => {
    const box = boxes.get(target);
    if (!box) return [];
    const x = box.x + box.width / 2;
    const arrowTop = box.y + box.height + sizes.labelGap;
    const arrowBottom = arrowTop + sizes.pointerLength;
    return stack.flatMap((pointer, k): Drawable[] => [
      {
        kind: 'line',
        id: `${pointer.id}-arrow`,
        x1: x,
        y1: arrowBottom,
        x2: x,
        y2: arrowTop,
        tone: 'signal',
        arrow: true,
      },
      {
        kind: 'text',
        id: pointer.id,
        x,
        y: arrowBottom + sizes.labelGap + sizes.fontLabel / 2 + k * labelLine,
        text: pointer.label,
        font: 'label',
        tone: 'signal-ink',
        align: 'center',
      },
    ]);
  });

  const markers: Drawable[] = scene.elements
    .filter((e): e is Marker => e.kind === 'marker')
    .flatMap((marker): Drawable[] => {
      const spot = spots.get(marker.target);
      if (!spot) return [];
      return [
        {
          kind: 'text',
          id: marker.id,
          x: treeLeft + markersLeft + spot.x,
          y: spot.y,
          text: marker.text,
          font: 'label',
          tone: MARKER_TONES[marker.state ?? 'default'] ?? 'ink-2',
          align: spot.align,
        },
      ];
    });

  const empty: Drawable[] =
    boxes.size === 0
      ? [
          {
            kind: 'text',
            id: EMPTY_TREE_ID,
            x: treeLeft + sizes.pointerLabelWidth / 2,
            y: h / 2,
            // A tree is null when empty; a scene can name it otherwise (Top K's "empty heap").
            text: typeof meta.emptyText === 'string' ? meta.emptyText : 'null',
            font: 'label',
            tone: meta.container === 'error' ? 'danger' : 'muted',
            align: 'center',
          },
        ]
      : [];

  // Room is always kept under the deepest level for a pointer, so a pointer walking down to a
  // leaf doesn't resize the drawing. A complete tree of n nodes is ⌊log₂ n⌋ levels deep.
  const treeRoom = Number(meta.treeRoom ?? 0);
  const depth = Math.max(
    treeRoom > 0 ? Math.floor(Math.log2(treeRoom)) : 0,
    Number(meta.levelRoom ?? 0),
    ...[...places.values()].map((place) => place.depth),
  );
  const tallestStack = Math.max(1, ...[...stacks.values()].map((stack) => stack.length));
  const treeHeight =
    boxes.size === 0 && treeRoom === 0
      ? h
      : depth * levelStep + h + sizes.labelGap + sizes.pointerLength + tallestStack * labelLine;

  const rowsTop = treeHeight + sizes.sceneGap;
  const rows = rowsBlock?.draw(rowsLeft, rowsTop) ?? [];
  const rowsBottom = rowsBlock ? rowsTop + rowsBlock.height : treeHeight;
  // Beside the tree and rows, or under the rows, left-aligned with them.
  const tableLeft = beside ? width + sizes.sceneGap : rowsBlock ? rowsLeft : 0;
  const tableTop = beside ? 0 : rowsBottom + sizes.sceneGap;
  const tableDrawables = table?.draw(tableLeft, tableTop) ?? [];
  return {
    drawables: [...edges, ...empty, ...nodes, ...labels, ...markers, ...rows, ...tableDrawables],
    width: table ? Math.max(width, tableLeft + table.width) : width,
    height: table ? Math.max(rowsBottom, tableTop + table.height) : rowsBottom,
  };
}

/** How far a marker stays from an edge that leans `run` sideways over one level. */
const edgeClearance = (run: number, sizes: VizSizes) =>
  (Math.abs(run) / (sizes.nodeHeight + sizes.treeLevelGap)) * (sizes.fontLabel / 2) +
  sizes.labelGap;

/**
 * The space between neighbours on a level. Two cousins' markers face each other across it, so
 * long ones ("false") spread the nodes out until both fit; short ones change nothing.
 */
function nodeGap(markerWidth: number, sizes: VizSizes): number {
  // A lone child or a pair of leaves has the steepest edge, so its marker reaches furthest out.
  const run = (sizes.nodeHeight + sizes.treeNodeGap) / 2;
  const reach = markerWidth + edgeClearance(run, sizes) - run / 2;
  const overhang = markerWidth > 0 ? reach - sizes.nodeHeight / 2 : 0;
  return Math.max(sizes.treeNodeGap, 2 * (overhang + sizes.labelGap));
}

type Spot = { x: number; y: number; align: 'left' | 'right' };

/**
 * Where each node's marker goes, in the tidy layout's coordinates: halfway up the edge to its
 * parent, on the outer side, or beside the root. The flatter the edge, the closer it comes to the
 * text's corner, so the space between them grows with it.
 */
function markerSpots(
  nodes: readonly TidyNode[],
  places: ReadonlyMap<string, TidyPlace>,
  sizes: VizSizes,
): Map<string, Spot> {
  const levelStep = sizes.nodeHeight + sizes.treeLevelGap;
  const centreY = (place: TidyPlace) => place.depth * levelStep + sizes.nodeHeight / 2;
  const spots = new Map<string, Spot>();
  for (const node of nodes) {
    const place = places.get(node.id);
    if (!place) continue;
    const parent = node.parent === undefined ? undefined : places.get(node.parent);
    if (!parent) {
      const x = place.x + node.width / 2 + sizes.labelGap;
      spots.set(node.id, { x, y: centreY(place), align: 'left' });
      continue;
    }
    const run = parent.x - place.x;
    const clear = edgeClearance(run, sizes);
    const onLeft = run > 0;
    spots.set(node.id, {
      x: (place.x + parent.x) / 2 + (onLeft ? -clear : clear),
      y: (centreY(place) + centreY(parent)) / 2,
      align: onLeft ? 'right' : 'left',
    });
  }
  return spots;
}

/**
 * Where a line between two nodes' centres crosses each node's circle. Pills are clipped at the
 * same radius; the rest of the line is hidden under their fill.
 */
function clipBetween(from: Box, to: Box) {
  const a = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  const b = { x: to.x + to.width / 2, y: to.y + to.height / 2 };
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const ux = (b.x - a.x) / length;
  const uy = (b.y - a.y) / length;
  const ra = from.height / 2;
  const rb = to.height / 2;
  return [
    { x: a.x + ux * ra, y: a.y + uy * ra },
    { x: b.x - ux * rb, y: b.y - uy * rb },
  ] as const;
}
