import type { ElementState, Scene, SceneElement } from '../../core/types';
import {
  balanceOf,
  balanceText,
  height,
  inorderIds,
  levelOrderIds,
  nodeById,
  parentOf,
  size,
  type Side,
  type TreeModel,
} from './model';

/** Rows drawn under the tree, by the label they're drawn with. */
export const ROWS = {
  visited: 'visit order',
  queue: 'queue',
  stack: 'stack',
} as const;

export type RowName = keyof typeof ROWS;

/** Per-step highlights for a tree scene. */
export type TreeAnnotations = {
  /** States for particular nodes, by id: the one being visited, the new one… */
  highlight?: Readonly<Record<string, ElementState>>;
  /** Every node not in `highlight`. */
  allNodes?: ElementState;
  /** States for edges, by the id of the child they lead to. */
  edges?: Readonly<Record<string, ElementState>>;
  /** Pointers such as cur and succ, by label. Null ones aren't drawn. */
  pointers?: Readonly<Record<string, string | null>>;
  /**
   * Rows under the tree, each a list of node ids: the visit order, a level-order traversal's
   * queue, an iterative traversal's stack. A row listed here is drawn (and keeps its room) even
   * while empty, so the drawing doesn't resize as it fills. `fresh` ids are the ones just added.
   */
  rows?: Partial<Record<RowName, readonly string[]>>;
  fresh?: readonly string[];
  /**
   * A dashed node where a value would be but isn't: a search that reached an empty child. It
   * hangs from `parent` on `side`, or stands as the root of an empty tree.
   */
  ghost?: { parent: string | null; side: Side; value: string; state: ElementState };
  /** The tree itself: 'error' when an operation can't run. */
  container?: ElementState;
};

export const edgeId = (childId: string) => `edge-${childId}`;
export const pointerId = (label: string) => `pointer-${label}`;
export const rowCellId = (row: RowName, nodeId: string) => `${row}-${nodeId}`;
export const GHOST_ID = 'ghost';

/**
 * Tree → scene for the `tree` renderer. Nodes are cells in `tree-node` slots naming their parent
 * and side, so the renderer lays the tree out; each parent link is an edge whose id belongs to
 * the child, so re-linking a node (a delete moving a subtree up) swings its edge to the new
 * parent. Rows are cells in `row` slots, ids per row and node, so the queue shifts as it drains.
 */
export function treeToScene(model: TreeModel, annotations: TreeAnnotations = {}): Scene {
  const reachable = new Set(levelOrderIds(model));
  const nodes = model.nodes.filter((node) => reachable.has(node.id));

  const cells: SceneElement[] = nodes.map((node) => {
    const link = parentOf(model, node.id);
    return {
      kind: 'cell',
      id: node.id,
      value: node.value,
      // An AVL tree shows each node's balance factor under its value.
      ...(model.balanced ? { detail: balanceText(balanceOf(model, node.id)) } : {}),
      state: annotations.highlight?.[node.id] ?? annotations.allNodes ?? 'default',
      slot: {
        type: 'tree-node',
        index: link?.side ?? 0,
        ...(link && reachable.has(link.parent.id) ? { parent: link.parent.id } : {}),
      },
    };
  });

  const edges: SceneElement[] = nodes.flatMap((node): SceneElement[] => {
    const link = parentOf(model, node.id);
    if (!link || !reachable.has(link.parent.id)) return [];
    return [
      {
        kind: 'edge',
        id: edgeId(node.id),
        from: link.parent.id,
        to: node.id,
        directed: false,
        state: annotations.edges?.[node.id] ?? 'default',
      },
    ];
  });

  const ghost = annotations.ghost;
  const ghostElements: SceneElement[] = ghost
    ? [
        {
          kind: 'cell',
          id: GHOST_ID,
          value: ghost.value,
          state: ghost.state,
          slot: {
            type: 'tree-node',
            index: ghost.side,
            ...(ghost.parent === null ? {} : { parent: ghost.parent }),
          },
        },
        ...(ghost.parent === null
          ? []
          : [
              {
                kind: 'edge' as const,
                id: edgeId(GHOST_ID),
                from: ghost.parent,
                to: GHOST_ID,
                directed: false,
                state: ghost.state,
              },
            ]),
      ]
    : [];

  const fresh = new Set(annotations.fresh ?? []);
  const rowNames = (Object.keys(ROWS) as RowName[]).filter((row) => annotations.rows?.[row]);
  const rowCells: SceneElement[] = rowNames.flatMap((row) =>
    (annotations.rows?.[row] ?? []).flatMap((id, index): SceneElement[] => {
      const node = nodeById(model, id);
      if (!node) return [];
      return [
        {
          kind: 'cell',
          id: rowCellId(row, id),
          value: node.value,
          state: fresh.has(id) ? 'new' : 'default',
          slot: { type: 'row', row: ROWS[row], index },
        },
      ];
    }),
  );

  const pointers: SceneElement[] = Object.entries(annotations.pointers ?? {}).flatMap(
    ([label, target]): SceneElement[] =>
      target === null ? [] : [{ kind: 'pointer', id: pointerId(label), label, target }],
  );

  const count = size(model);
  const root = nodeById(model, model.root)?.value;
  return {
    renderer: 'tree',
    elements: [...cells, ...ghostElements, ...edges, ...rowCells, ...pointers],
    meta: {
      kind: 'binary',
      tree: model.balanced ? 'avl' : model.ordered ? 'bst' : 'binary',
      size: count,
      height: count === 0 ? '–' : height(model),
      values: (model.ordered ? inorderIds(model) : levelOrderIds(model))
        .map((id) => nodeById(model, id)!.value)
        .join(', '),
      rows: rowNames.map((row) => ROWS[row]).join('|'),
      container: annotations.container ?? 'default',
      ...(root === undefined ? {} : { root }),
    },
  };
}
