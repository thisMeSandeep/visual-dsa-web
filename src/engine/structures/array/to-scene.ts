import type { ElementState, Scene, SceneElement } from '../../core/types';
import { capacity, type ArrayItem, type ArrayModel } from './model';

/** Per-step highlights for an array scene. */
export type ArrayAnnotations = {
  /** States for particular items, by id: the one being read, moved, found… */
  highlight?: Readonly<Record<string, ElementState>>;
  /** Every item not in `highlight`, e.g. visited once a traversal ends. */
  allItems?: ElementState;
  /**
   * Labelled pointers at items: "i" during a linear search, or binary search's low, mid and
   * high (low and high drawn below the row). A pointer at an index with no item isn't drawn.
   */
  pointers?: readonly ArrayPointer[];
  /** An item lifted out of the row, above slot `index`: insertion sort's key over the gap. */
  held?: { item: ArrayItem; index: number };
  /** Keeps room above the row for a held item even while none is held. */
  laneHeld?: boolean;
  /** The old array's slots while the items are copied into the new, bigger one. */
  source?: readonly (ArrayItem | null)[];
  /** The array itself: 'error' when an index is out of bounds or it can't grow. */
  container?: ElementState;
  /**
   * Keeps room under the row for `below` pointers even while none are shown, so the drawing
   * doesn't change size when they appear (binary search).
   */
  laneBelow?: boolean;
  /**
   * Labelled rows of cells under the array, top to bottom: a pattern's deque, stack, prefix
   * sums or answers. A row is drawn (with its label) even while empty, so it doesn't appear late.
   */
  rows?: readonly ArrayRow[];
  /** Room kept in each row, in cells, so a row doesn't widen the drawing as it fills. */
  rowRoom?: number;
  /** A key → value table under the array (or beside it, `side: 'right'`): one row per key. */
  table?: ArrayTable;
  /** Extra facts for the stat strip and describe(), e.g. how much of a search range is left. */
  meta?: Readonly<Record<string, number | string>>;
};

/** One cell of a row or table. Ids must be unique in the scene and stable while it moves. */
export type ArrayRowCell = {
  id: string;
  value: string;
  state?: ElementState;
  detail?: string;
  /** The slot this cell sits under, when the row has gaps (answers found out of order). */
  at?: number;
};

export type ArrayRow = {
  label: string;
  cells: readonly ArrayRowCell[];
  /** Number the cells underneath (0, 1, …), as a prefix row's indices. Stacked rows only. */
  indexed?: boolean;
};

export type ArrayTable = {
  /** Column names over the cells, e.g. ['count']. */
  columns?: readonly string[];
  /** One row per key, its label the key. */
  rows: readonly ArrayRow[];
  /** Room kept for this many keys, so the table doesn't grow taller as keys arrive. */
  room?: number;
  side?: 'right';
};

export type ArrayPointer = { label: string; index: number; side?: 'below' };

/** Each pointer's element id, from its label, so a pointer keeps its id as it moves. */
export const pointerId = (label: string) => `pointer-${label}`;
/** Prefix for an old-array cell whose item has already been copied: what's left behind. */
export const COPIED_PREFIX = 'copied:';

/**
 * Array → scene. Items are cells in their slot; while the array grows, the old array's items
 * sit in `source` slots and move down one by one as they're copied, leaving a dimmed copy
 * behind. Meta carries what the renderer, describe() and the sandbox stats need.
 */
export function arrayToScene(model: ArrayModel, annotations: ArrayAnnotations = {}): Scene {
  const stateOf = (item: ArrayItem) =>
    annotations.highlight?.[item.id] ?? annotations.allItems ?? 'default';

  const cells: SceneElement[] = model.slots.flatMap((item, index): SceneElement[] =>
    item
      ? [
          {
            kind: 'cell',
            id: item.id,
            value: item.value,
            ...(item.tag === undefined ? {} : { detail: item.tag }),
            state: stateOf(item),
            slot: { type: 'index', index },
          },
        ]
      : [],
  );
  const { held } = annotations;
  if (held) {
    cells.push({
      kind: 'cell',
      id: held.item.id,
      value: held.item.value,
      ...(held.item.tag === undefined ? {} : { detail: held.item.tag }),
      state: stateOf(held.item),
      slot: { type: 'held', index: held.index },
    });
  }

  const placed = new Set(model.slots.flatMap((item) => (item ? [item.id] : [])));
  const source: SceneElement[] = (annotations.source ?? []).flatMap(
    (item, index): SceneElement[] => {
      if (!item) return [];
      const copied = placed.has(item.id);
      return [
        {
          kind: 'cell',
          id: copied ? `${COPIED_PREFIX}${item.id}` : item.id,
          value: item.value,
          state: copied ? 'dimmed' : 'default',
          slot: { type: 'source', index },
        },
      ];
    },
  );

  const pointers: SceneElement[] = (annotations.pointers ?? []).flatMap(
    ({ label, index, side }): SceneElement[] => {
      const target = model.slots[index];
      if (!target) return [];
      return [
        { kind: 'pointer', id: pointerId(label), label, target: target.id, ...(side && { side }) },
      ];
    },
  );

  const rowCells = (rows: readonly ArrayRow[]): SceneElement[] =>
    rows.flatMap(({ label, cells: inRow }) =>
      inRow.map((cell, index): SceneElement => ({
        kind: 'cell',
        id: cell.id,
        value: cell.value,
        ...(cell.detail === undefined ? {} : { detail: cell.detail }),
        state: cell.state ?? 'default',
        slot: { type: 'row', row: label, index: cell.at ?? index },
      })),
    );
  const { rows, table } = annotations;
  const labels = (list: readonly ArrayRow[]) => list.map((row) => row.label).join('|');

  return {
    renderer: 'array',
    elements: [
      ...cells,
      ...source,
      ...rowCells(rows ?? []),
      ...rowCells(table?.rows ?? []),
      ...pointers,
    ],
    meta: {
      size: model.size,
      capacity: capacity(model),
      container: annotations.container ?? 'default',
      ...(annotations.source ? { sourceCapacity: annotations.source.length } : {}),
      ...(model.addresses
        ? { addressBase: model.addresses.base, addressStride: model.addresses.stride }
        : {}),
      ...(annotations.laneBelow ? { laneBelow: 1 } : {}),
      ...(annotations.laneHeld || held ? { laneHeld: 1 } : {}),
      ...(rows && rows.length > 0 ? { rows: labels(rows) } : {}),
      ...(rows?.some((row) => row.indexed)
        ? { indexed: labels(rows.filter((row) => row.indexed)) }
        : {}),
      ...(annotations.rowRoom === undefined ? {} : { rowRoom: annotations.rowRoom }),
      ...(table
        ? {
            table: labels(table.rows),
            ...(table.columns ? { columns: table.columns.join('|') } : {}),
            ...(table.room === undefined ? {} : { tableRoom: table.room }),
            ...(table.side ? { tableSide: table.side } : {}),
          }
        : {}),
      ...annotations.meta,
    },
  };
}
