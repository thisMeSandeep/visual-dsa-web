import type { ElementState, Scene, SceneElement } from '../../core/types';
import { heapSize, parentIndex, type HeapModel } from './model';

/** The row under the tree: the same items, in array order. */
export const ARRAY_ROW = 'array';

/** Per-step highlights for a heap scene. */
export type HeapAnnotations = {
  /** States for particular items, by array index; shown on the node and its array cell alike. */
  highlight?: Readonly<Record<number, ElementState>>;
  /** Every item not in `highlight`. */
  allItems?: ElementState;
  /** States for edges, by the index of the child they lead to. */
  edges?: Readonly<Record<number, ElementState>>;
  /** The heap itself: 'error' when an operation can't run (full, or empty). */
  container?: ElementState;
};

export const heapEdgeId = (index: number) => `edge-${index}`;
export const arrayCellId = (itemId: string) => `${ARRAY_ROW}-${itemId}`;

/**
 * Heap → scene for the `tree` renderer: each item twice, as a node of the complete tree and as a
 * cell of the array row under it, in the same state, so the two views move together. Nodes keep
 * their item's id, so a swap shows two nodes trading places; edges belong to positions (index i's
 * edge runs up to (i − 1) / 2), so they stay still while items move along them.
 *
 * Heap sort's sorted tail stays where it is in both views, in `sorted`, its edges dimmed, so the
 * tree keeps its shape while the heap inside it shrinks.
 */
export function heapToScene(
  model: HeapModel,
  annotations: HeapAnnotations = {},
  /** The array row's label, and whether its cells are numbered (Top K calls it "heap", unnumbered). */
  { row = ARRAY_ROW, indexed = true }: { row?: string; indexed?: boolean } = {},
): Scene {
  const size = heapSize(model);
  const sorted = model.sorted ?? 0;
  const stateOf = (i: number) =>
    annotations.highlight?.[i] ?? (i >= size ? 'sorted' : (annotations.allItems ?? 'default'));
  const nodes: SceneElement[] = model.items.map((item, i) => ({
    kind: 'cell',
    id: item.id,
    value: item.value,
    ...(item.detail === undefined ? {} : { detail: item.detail }),
    state: stateOf(i),
    slot: {
      type: 'tree-node',
      // Odd indices are left children, even ones right.
      index: i % 2 === 1 ? 0 : 1,
      ...(i === 0 ? {} : { parent: model.items[parentIndex(i)]!.id }),
    },
  }));
  const edges: SceneElement[] = model.items.slice(1).map((item, k) => {
    const i = k + 1;
    return {
      kind: 'edge',
      id: heapEdgeId(i),
      from: model.items[parentIndex(i)]!.id,
      to: item.id,
      directed: false,
      state: annotations.edges?.[i] ?? (i >= size ? 'dimmed' : 'default'),
    };
  });
  const cells: SceneElement[] = model.items.map((item, i) => ({
    kind: 'cell',
    id: row === ARRAY_ROW ? arrayCellId(item.id) : `${row}-${item.id}`,
    value: item.value,
    ...(item.detail === undefined ? {} : { detail: item.detail }),
    state: stateOf(i),
    slot: { type: 'row', row, index: i },
  }));

  const top = size > 0 ? model.items[0]?.value : undefined;
  return {
    renderer: 'tree',
    elements: [...nodes, ...edges, ...cells],
    meta: {
      kind: 'binary',
      heap: model.kind,
      size: model.items.length,
      values: model.items.map((item) => item.value).join(', '),
      rows: row,
      ...(indexed ? { indexed: row } : {}),
      container: annotations.container ?? 'default',
      ...(top === undefined ? {} : { top }),
      ...(model.sorted === undefined ? {} : { heapSize: size, sorted }),
    },
  };
}
