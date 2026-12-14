/**
 * Labelled rows of cells drawn with a tree, graph or array (VISUAL-SPEC §7). Pure, so it's unit-tested
 * through the renderers that use it. Two kinds, which a scene can have both of:
 *
 *   stacked rows (meta rows)       a table (meta table, columns)
 *   visit order                         dist via        ← meta columns, if any
 *   [A][B][C]                        A  [0]  [–]
 *   queue                            B  [3]  [C]
 *   [D][E]
 *
 * Stacked rows hold a traversal's visit order, queue or stack, a heap's array, or a pattern's
 * deque, stack or prefix sums under an array; a table holds a graph's adjacency list or matrix,
 * Dijkstra's distances, or a hash map's keys and counts beside an array. Each comes from its meta key (labels
 * joined by |, top to bottom) and cells in `row` slots naming their row. Room is kept for
 * `reserved` cells per row, so the drawing doesn't resize as rows fill, and for meta `spareRows`
 * rows that come later (union-find's ranks). Stacked rows named in
 * meta `indexed` number their cells underneath, or write meta `indexLabels` there instead (a parent
 * array's items). Swapping cells pass each other on an arc. A cell's
 * detail (a priority queue entry's distance) is its second line.
 */
import type { Scene, SceneElement } from '@/engine/core/types';
import type { VizSizes } from '@/theme';

import type { Drawable } from '../canvas/types';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

export type RowsBlock = {
  width: number;
  height: number;
  /** The block's drawables with its top-left corner at (left, top). */
  draw: (left: number, top: number) => Drawable[];
};

const rowIndex = (cell: Cell) => (cell.slot.type === 'row' ? cell.slot.index : 0);
const split = (value: number | string | undefined) =>
  String(value ?? '')
    .split('|')
    .filter((part) => part.length > 0);

/** What the two kinds share: the cells of each labelled row, how many to keep room for, a box. */
function rowCells(scene: Scene, sizes: VizSizes, labels: readonly string[], reserved: number) {
  const wanted = new Set(labels);
  const cells = scene.elements.filter(
    (e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && wanted.has(e.slot.row),
  );
  const room = Math.max(1, reserved, ...cells.map((cell) => rowIndex(cell) + 1));
  const step = sizes.cellWidth + sizes.gap;
  return {
    inRow: (label: string) =>
      cells.filter((cell) => cell.slot.type === 'row' && cell.slot.row === label),
    step,
    cellsWidth: room * step - sizes.gap,
    box: (cell: Cell, x: number, y: number): Drawable => ({
      kind: 'box',
      id: cell.id,
      x,
      y,
      width: sizes.cellWidth,
      height: sizes.nodeHeight,
      state: cell.state,
      value: cell.value,
      ...(cell.detail === undefined ? {} : { detail: cell.detail }),
      ...(cell.state === 'swapping' ? { arc: true } : {}),
    }),
  };
}

/**
 * Measures the scene's stacked rows (meta `rows`), if it has any: each row's label above its
 * cells. `reserved` is the fewest cells to keep room for in each row (a tree's size, a graph's
 * node count); a longer row widens the block.
 */
export function measureRows(
  scene: Scene,
  sizes: VizSizes,
  reserved: number,
): RowsBlock | undefined {
  const meta = scene.meta ?? {};
  const labels = split(meta.rows);
  if (labels.length === 0) return undefined;
  const { inRow, step, cellsWidth, box } = rowCells(scene, sizes, labels, reserved);
  const h = sizes.nodeHeight;
  const indexed = new Set(split(meta.indexed));
  const indexLabels = split(meta.indexLabels);
  const indexRoom = sizes.labelGap + sizes.fontIndex;
  const tops: number[] = [];
  let next = 0;
  for (const label of labels) {
    tops.push(next);
    next +=
      sizes.fontLabel + sizes.labelGap + h + (indexed.has(label) ? indexRoom : 0) + sizes.levelGap;
  }
  next += Number(meta.spareRows ?? 0) * (sizes.fontLabel + sizes.labelGap + h + sizes.levelGap);
  return {
    width: cellsWidth,
    height: next - sizes.levelGap,
    draw: (left, top) => {
      const cellX = (index: number) => left + index * step;
      return labels.flatMap((label, k): Drawable[] => {
        const rowTop = top + (tops[k] ?? 0);
        const cellTop = rowTop + sizes.fontLabel + sizes.labelGap;
        const row = inRow(label);
        return [
          {
            kind: 'text',
            id: `row-label-${label}`,
            x: left,
            y: rowTop + sizes.fontLabel / 2,
            text: label,
            font: 'label',
            tone: 'muted',
            align: 'left',
          },
          ...row.map((cell) => box(cell, cellX(rowIndex(cell)), cellTop)),
          ...(indexed.has(label)
            ? row.map((cell): Drawable => ({
                kind: 'text',
                id: `row-index-${label}-${rowIndex(cell)}`,
                x: cellX(rowIndex(cell)) + sizes.cellWidth / 2,
                y: cellTop + h + sizes.labelGap + sizes.fontIndex / 2,
                text: indexLabels[rowIndex(cell)] ?? String(rowIndex(cell)),
                font: 'index',
                tone: 'muted',
                align: 'center',
              }))
            : []),
        ];
      });
    },
  };
}

/**
 * Measures the scene's table (meta `table`), if it has one: each row's label in a column of its
 * own, left of its cells, the rows close together, and column names (meta `columns`) on top.
 * `reservedRows` keeps room for that many rows (a hash map's keys as they arrive), so the table
 * is drawn, its column names and all, even before its first row.
 */
export function measureTable(
  scene: Scene,
  sizes: VizSizes,
  reserved: number,
  reservedRows = 0,
): RowsBlock | undefined {
  const meta = scene.meta ?? {};
  const labels = split(meta.table);
  if (labels.length === 0 && reservedRows === 0) return undefined;
  const columns = split(meta.columns);
  const { inRow, step, cellsWidth, box } = rowCells(
    scene,
    sizes,
    labels,
    Math.max(reserved, columns.length),
  );
  const h = sizes.nodeHeight;
  // Room for the longest key, and never less than a pointer label's (short keys line up).
  const longest = Math.max(0, ...labels.map((label) => label.length));
  const labelWidth = Math.max(
    sizes.pointerLabelWidth,
    longest * sizes.fontLabel * sizes.monoAdvance + sizes.labelGap,
  );
  const header = columns.length > 0 ? sizes.fontLabel + sizes.labelGap : 0;
  return {
    width: labelWidth + cellsWidth,
    height: header + Math.max(1, labels.length, reservedRows) * (h + sizes.gap) - sizes.gap,
    draw: (left, top) => {
      const cellX = (index: number) => left + labelWidth + index * step;
      return [
        ...columns.map((name, index): Drawable => ({
          kind: 'text',
          id: `table-column-${name}`,
          x: cellX(index) + sizes.cellWidth / 2,
          y: top + sizes.fontLabel / 2,
          text: name,
          font: 'label',
          tone: 'muted',
          align: 'center',
        })),
        ...labels.flatMap((label, k): Drawable[] => {
          const rowTop = top + header + k * (h + sizes.gap);
          return [
            {
              kind: 'text',
              id: `table-label-${label}`,
              x: left,
              y: rowTop + h / 2,
              text: label,
              font: 'label',
              tone: 'muted',
              align: 'left',
            },
            ...inRow(label).map((cell) => box(cell, cellX(rowIndex(cell)), rowTop)),
          ];
        }),
      ];
    },
  };
}
