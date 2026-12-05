import type { ElementState, Scene, SceneElement } from '../../core/types';
import { answer, headers, type CellAt, type DpModel } from './model';

/** Per-step highlights for a table. */
export type DpAnnotations = {
  /** States for particular cells, by `cellKey`. Every other cell is `default`. */
  cells?: Readonly<Record<string, ElementState>>;
  /** Arrows from the cells a value was worked out from to the cell it went into. */
  arrows?: readonly (readonly [from: CellAt, to: CellAt])[];
  /** The table itself: 'error' when an operation can't run. */
  container?: ElementState;
};

export const cellKey = ([row, col]: CellAt) => `${row},${col}`;
export const dpCellId = ([row, col]: CellAt) => `cell-${row}-${col}`;

/**
 * Table → scene for the `dp-table` renderer: one cell element per table cell in a `grid` slot,
 * an edge for each arrow (from a source cell to the cell worked out from it), and the row and
 * column names in meta (`rows`, `columns`, joined by |, with `rowTitle` and `colTitle` saying what
 * each side means). Cells keep their ids for the whole run, so a value fades in where it's written.
 */
export function dpToScene(model: DpModel, annotations: DpAnnotations = {}): Scene {
  const cells: SceneElement[] = model.cells.flatMap((row, r) =>
    row.map((value, c): SceneElement => ({
      kind: 'cell',
      id: dpCellId([r, c]),
      value,
      state: annotations.cells?.[cellKey([r, c])] ?? 'default',
      slot: { type: 'grid', row: r, col: c },
    })),
  );
  const arrows: SceneElement[] = (annotations.arrows ?? []).map(([from, to]) => ({
    kind: 'edge',
    id: `arrow-${dpCellId(from)}-${dpCellId(to)}`,
    from: dpCellId(from),
    to: dpCellId(to),
    directed: true,
    state: 'active',
  }));
  const names = headers(model);
  const result = answer(model);
  const filled = model.cells.flat().filter((value) => value !== '').length;
  return {
    renderer: 'dp-table',
    elements: [...cells, ...arrows],
    meta: {
      problem: model.problem,
      rows: names.rows.join('|'),
      columns: names.columns.join('|'),
      colTitle: names.colTitle,
      ...(names.rowTitle === undefined ? {} : { rowTitle: names.rowTitle }),
      filled,
      size: model.cells.length * (model.cells[0]?.length ?? 0),
      container: annotations.container ?? 'default',
      ...(result === undefined ? {} : { answer: result }),
      // For the sandbox's stat strip.
      ...(model.problem === 'stairs' ? { n: model.n } : {}),
      ...(model.problem === 'knapsack'
        ? { capacity: model.capacity, items: model.items.length }
        : {}),
      ...(model.problem === 'lcs' ? { words: `${model.a} ${model.b}` } : {}),
    },
  };
}
