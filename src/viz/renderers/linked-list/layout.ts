/**
 * Linked-list scene → drawables (VISUAL-SPEC §7). Pure, so it's unit-tested.
 *
 *               [21]                  ← raised: a node being linked in (or out)
 *              ↗    ↘
 *   [12] ──→ [ 7] ──────→ [30] ──→ null
 *    ↑         ↑
 *   head      cur                     ← pointer labels, stacked under their node
 *
 * A doubly linked list draws two arrows per link: next above the centre line, prev below.
 * Arrows are clipped to the boxes, so a re-aimed pointer swings from one node to another.
 *
 * A circular list has no null: the arrow from the last node back to the head is a loop round
 * the outside, out of the last node's right side, under the pointer labels, and into the head
 * from the left.
 *
 *    ┌→ [12] ──→ [ 7] ──→ [30] ─┐
 *    │   ↑                  ↑   │
 *    │  head               tail │
 *    └──────────────────────────┘
 *
 * A list with a cycle (meta loopTo) has no null either: its last node points back at an earlier
 * one, any node, not only the head. That arrow loops over the top, through the empty raised
 * lane, so it crosses no arrow or label: out of the last node's right side, up, left, and down
 * into the node it points at.
 *
 *              ┌──────────────────┐
 *              ↓                  │
 *   [12] ──→ [ 7] ──→ [30] ──→ [ 4] ─┘
 *
 * A link that skips nodes still in the row (in-place reversal re-aims next past them) arcs over
 * the top instead of running through them: up from the right of its node's top, across, and
 * down into the left of the target's top. Two such links take different heights.
 *
 *         ┌───────────────────┐
 *         │                   ↓
 *   [12] ─┘  [ 7] ←── [30]   [ 4]
 */
import type { ElementState, Scene, SceneElement } from '@/engine/core/types';
import { NULL_ID } from '@/engine/structures/linked-list';
import type { ColorToken, VizSizes } from '@/theme';

import type { Drawable } from '../../canvas/types';

export type ListLayout = { drawables: Drawable[]; width: number; height: number };

export const NULL_ARROW_ID = 'null-arrow';

/** Pointer labels stack under a node in this order; walking pointers not listed go last. */
const LABEL_ORDER = ['head', 'tail', 'prev', 'cur', 'next'];

const EDGE_TONES: Partial<Record<ElementState, ColorToken>> = {
  active: 'signal',
  new: 'primary',
  dimmed: 'line',
};

type Cell = Extract<SceneElement, { kind: 'cell' }>;
type Edge = Extract<SceneElement, { kind: 'edge' }>;
type Pointer = Extract<SceneElement, { kind: 'pointer' }>;
type Point = { x: number; y: number };

export function layoutList(scene: Scene, sizes: VizSizes): ListLayout {
  const meta = scene.meta ?? {};
  const w = sizes.cellWidth;
  const h = sizes.nodeHeight;
  const step = w + sizes.linkGap;
  const offset = meta.kind === 'doubly' ? sizes.linkOffset : 0;
  const errorState = meta.container === 'error';
  const circular = meta.circular === 'yes';
  const cycle = meta.loopTo !== undefined;
  // A circular list keeps room left of the head for its loop to come back in.
  const margin = circular ? sizes.linkGap / 2 : 0;

  // Vertical: the raised lane, the row, then pointer labels under it.
  const rowTop = h + sizes.sceneGap;
  const rowCentre = rowTop + h / 2;
  const rowBottom = rowTop + h;

  // Pointer labels stack under the row; a circular list's loop runs below room for the most of
  // them under one node (at least two, so it doesn't jump as pointers come and go).
  const labelLine = sizes.fontLabel + sizes.labelGap;
  const arrowTop = rowBottom + sizes.labelGap;
  const arrowBottom = arrowTop + sizes.pointerLength;
  const perTarget = new Map<string, number>();
  for (const e of scene.elements) {
    if (e.kind === 'pointer') perTarget.set(e.target, (perTarget.get(e.target) ?? 0) + 1);
  }
  const loopY = arrowBottom + Math.max(2, ...perTarget.values()) * labelLine + sizes.labelGap;

  const cells = scene.elements.filter((e): e is Cell => e.kind === 'cell');
  const placeOf = (cell: Cell) =>
    cell.slot.type === 'link' ? cell.slot : { index: 0, raised: false };
  const centreOf = (cell: Cell): Point => {
    const { index, raised } = placeOf(cell);
    return { x: margin + index * step + w / 2, y: raised ? h / 2 : rowCentre };
  };

  const nodes: Drawable[] = cells.map((cell) => {
    const centre = centreOf(cell);
    return {
      kind: 'box',
      id: cell.id,
      x: centre.x - w / 2,
      y: centre.y - h / 2,
      width: w,
      height: h,
      state: cell.state,
      value: cell.value,
    };
  });

  // Arrows between nodes, from box edge to box edge.
  const byId = new Map(cells.map((cell) => [cell.id, cell]));
  const loops = (from: Cell, to: Cell) =>
    (circular || cycle) && placeOf(to).index <= placeOf(from).index;
  // Links that would run through a node in the row arc over it, the leftmost lowest.
  const inRow = new Set(
    cells.filter((cell) => !placeOf(cell).raised).map((cell) => placeOf(cell).index),
  );
  const skipLevel = new Map(
    scene.elements
      .filter((e): e is Edge => e.kind === 'edge')
      .flatMap((edge) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to || loops(from, to)) return [];
        if (placeOf(from).raised || placeOf(to).raised) return [];
        const [a, b] = [placeOf(from).index, placeOf(to).index].sort((x, y) => x - y);
        const crosses = [...inRow].some((index) => index > a! && index < b!);
        return crosses ? [{ id: edge.id, start: placeOf(from).index }] : [];
      })
      .sort((a, b) => a.start - b.start)
      .map(({ id }, level) => [id, level] as const),
  );
  const edges: Drawable[] = scene.elements
    .filter((e): e is Edge => e.kind === 'edge')
    .flatMap((edge): Drawable[] => {
      const from = byId.get(edge.from);
      const to = byId.get(edge.to);
      if (!from || !to) return [];
      // In a circular list, the link from the last node back to the head loops round.
      if (circular && placeOf(to).index <= placeOf(from).index) {
        return [
          {
            kind: 'path',
            id: `${edge.id}-loop`,
            path: loopPath(
              centreOf(from),
              centreOf(to),
              w / 2,
              sizes.linkGap / 2,
              loopY,
              sizes.arrowSize,
            ),
            tone: EDGE_TONES[edge.state] ?? 'edge',
            strokeWidth: 'normal',
          },
        ];
      }
      const level = skipLevel.get(edge.id);
      if (level !== undefined) {
        return [
          {
            kind: 'path',
            id: `${edge.id}-skip`,
            path: arcOverPath(
              centreOf(from),
              centreOf(to),
              { halfWidth: w / 2, halfHeight: h / 2 },
              rowTop - (level + 1) * (sizes.linkGap / 2),
              sizes.arrowSize,
            ),
            tone: EDGE_TONES[edge.state] ?? 'edge',
            strokeWidth: 'normal',
          },
        ];
      }
      const [start, end] = arrowBetween(centreOf(from), centreOf(to), w / 2, h / 2, offset);
      // In a list with a cycle, the link from the last node back to an earlier one loops over.
      if (cycle && placeOf(to).index <= placeOf(from).index) {
        return [
          {
            kind: 'path',
            id: `${edge.id}-loop`,
            path: loopOverPath(
              centreOf(from),
              centreOf(to),
              { halfWidth: w / 2, halfHeight: h / 2 },
              sizes.linkGap / 2,
              rowTop - sizes.linkGap / 2,
              sizes.arrowSize,
            ),
            tone: EDGE_TONES[edge.state] ?? 'edge',
            strokeWidth: 'normal',
          },
        ];
      }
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
        },
      ];
    });

  // `null` after the last node in the row, with an arrow from it when its next is null.
  const rowCells = cells.filter((cell) => !placeOf(cell).raised);
  const last = rowCells.reduce<Cell | undefined>(
    (best, cell) => (!best || placeOf(cell).index > placeOf(best).index ? cell : best),
    undefined,
  );
  const nullIndex = last ? placeOf(last).index + 1 : 0;
  const nullX = margin + nullIndex * step;
  const nullText: Drawable = {
    kind: 'text',
    id: NULL_ID,
    x: nullX,
    y: rowCentre,
    text: 'null',
    font: 'label',
    tone: errorState ? 'danger' : 'muted',
    align: 'left',
  };
  const lastPointsNowhere =
    last &&
    !scene.elements.some(
      (e) => e.kind === 'edge' && e.from === last.id && e.id.startsWith('next-'),
    );
  // A circular list, or one with a cycle, has no null, except as what head points to while empty.
  const showNull = !(circular || cycle) || cells.length === 0;
  const nullArrow: Drawable[] =
    lastPointsNowhere && !circular
      ? [
          {
            kind: 'line',
            id: NULL_ARROW_ID,
            x1: placeOf(last).index * step + w,
            y1: rowCentre - offset,
            x2: nullX - sizes.labelGap,
            y2: rowCentre - offset,
            tone: 'edge',
            arrow: true,
          },
        ]
      : [];

  // Pointer labels under their node (or under null), stacked in a fixed order.
  const pointers = scene.elements.filter((e): e is Pointer => e.kind === 'pointer');
  const rank = (label: string) => {
    const index = LABEL_ORDER.indexOf(label);
    return index === -1 ? LABEL_ORDER.length : index;
  };
  const stacks = new Map<string, Pointer[]>();
  for (const pointer of [...pointers].sort((a, b) => rank(a.label) - rank(b.label))) {
    stacks.set(pointer.target, [...(stacks.get(pointer.target) ?? []), pointer]);
  }
  const labelY = (k: number) => arrowBottom + sizes.labelGap + sizes.fontLabel / 2 + k * labelLine;
  const labels: Drawable[] = [...stacks].flatMap(([target, stack]) => {
    const cell = byId.get(target);
    const x =
      target === NULL_ID
        ? nullX + sizes.pointerLabelWidth / 2
        : cell
          ? centreOf(cell).x
          : undefined;
    if (x === undefined) return [];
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
        y: labelY(k),
        text: pointer.label,
        font: 'label',
        tone: 'signal-ink',
        align: 'center',
      },
    ]);
  });

  const tallestStack = Math.max(0, ...[...stacks.values()].map((stack) => stack.length));
  const maxIndex = Math.max(-1, ...cells.map((cell) => placeOf(cell).index));
  return {
    drawables: [...edges, ...nullArrow, ...(showNull ? [nullText] : []), ...nodes, ...labels],
    width:
      circular && cells.length > 0
        ? 2 * margin + (maxIndex + 1) * step - sizes.linkGap
        : cycle && cells.length > 0
          ? (maxIndex + 1) * step - sizes.linkGap / 2
          : Math.max((maxIndex + 1) * step - sizes.linkGap, nullX + sizes.pointerLabelWidth),
    height: circular
      ? loopY + sizes.edgeWidth
      : tallestStack === 0
        ? rowBottom
        : arrowBottom + tallestStack * labelLine,
  };
}

/**
 * Start and end of an arrow from one box to another: on each box's edge, along the line between
 * their centres, shifted `offset` to the arrow's left (so next and prev arrows sit apart).
 */
function arrowBetween(
  from: Point,
  to: Point,
  halfWidth: number,
  halfHeight: number,
  offset: number,
): [Point, Point] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  // How far along the centre line each box's edge is.
  const clip = Math.min(
    dx === 0 ? Infinity : halfWidth / Math.abs(dx),
    dy === 0 ? Infinity : halfHeight / Math.abs(dy),
  );
  const shift = { x: (dy / length) * offset, y: (-dx / length) * offset };
  return [
    { x: from.x + dx * clip + shift.x, y: from.y + dy * clip + shift.y },
    { x: to.x - dx * clip + shift.x, y: to.y - dy * clip + shift.y },
  ];
}

/**
 * The loop from a circular list's last node back to the head: right out of `from`, down past the
 * pointer labels to `bottom`, left past the head, up, and into the head's left side.
 */
function loopPath(
  from: Point,
  to: Point,
  halfWidth: number,
  reach: number,
  bottom: number,
  head: number,
): string {
  const startX = from.x + halfWidth;
  const rightX = startX + reach;
  const endX = to.x - halfWidth;
  const leftX = endX - reach;
  return (
    `M ${startX} ${from.y} H ${rightX} V ${bottom} H ${leftX} V ${to.y} H ${endX} ` +
    `M ${endX - head} ${to.y - head} L ${endX} ${to.y} L ${endX - head} ${to.y + head}`
  );
}

/**
 * The loop from the last node of a list with a cycle back to an earlier node: right out of
 * `from`, up to `top` (above the row), left to over `to`, and down into its top.
 */
function loopOverPath(
  from: Point,
  to: Point,
  box: { halfWidth: number; halfHeight: number },
  reach: number,
  top: number,
  head: number,
): string {
  const startX = from.x + box.halfWidth;
  const rightX = startX + reach;
  const endY = to.y - box.halfHeight;
  return (
    `M ${startX} ${from.y} H ${rightX} V ${top} H ${to.x} V ${endY} ` +
    `M ${to.x - head} ${endY - head} L ${to.x} ${endY} L ${to.x + head} ${endY - head}`
  );
}

/**
 * A link that skips nodes in the row, arcing over them: up from the half of `from`'s top facing
 * `to`, across at `top`, and down into the half of `to`'s top facing back.
 */
function arcOverPath(
  from: Point,
  to: Point,
  box: { halfWidth: number; halfHeight: number },
  top: number,
  head: number,
): string {
  const direction = Math.sign(to.x - from.x);
  const startX = from.x + (direction * box.halfWidth) / 2;
  const endX = to.x - (direction * box.halfWidth) / 2;
  const endY = to.y - box.halfHeight;
  return (
    `M ${startX} ${from.y - box.halfHeight} V ${top} H ${endX} V ${endY} ` +
    `M ${endX - head} ${endY - head} L ${endX} ${endY} L ${endX + head} ${endY - head}`
  );
}
