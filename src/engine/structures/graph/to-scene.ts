import type { ElementState, Scene, SceneElement } from '../../core/types';
import type { GraphModel } from './model';

/** A labelled row of cells: a search's queue, stack or visit order, or a row of a table. */
export type GraphRow = Readonly<{
  label: string;
  /**
   * Ids are unique across the scene, so a cell can move along its row as it changes. A detail
   * is the cell's second line, such as a priority queue entry's distance.
   */
  cells: readonly Readonly<{ id: string; value: string; detail?: string; state?: ElementState }>[];
  /** For a stacked row: what's written under each cell, such as whose parent it holds. */
  indexLabels?: readonly string[];
}>;

/**
 * A table drawn with the graph: one row per label, e.g. each vertex's adjacency list or matrix
 * row, or its distance and previous vertex. `columns` name the columns; `beside` puts the table
 * to the right of the board instead of under it.
 */
export type GraphTable = Readonly<{
  rows: readonly GraphRow[];
  columns?: readonly string[];
  beside?: boolean;
  /**
   * With a table beside the board, stacked rows go under the table too, not just under the
   * board: for rows wide enough to run under a tall table (Kruskal's sorted edges).
   */
  rowsBelow?: boolean;
}>;

/** Per-step highlights for a graph scene. */
export type GraphAnnotations = {
  /** States for particular nodes and edges, by id. */
  highlight?: Readonly<Record<string, ElementState>>;
  /** Every node not in `highlight`. */
  allNodes?: ElementState;
  /** Every edge not in `highlight`. */
  allEdges?: ElementState;
  /** A second line in some nodes, by id: a distance, a degree, a component number. */
  details?: Readonly<Record<string, string>>;
  /** Rows under the graph (and under its table, if that's under it too), top to bottom. */
  rows?: readonly GraphRow[];
  /** A table: each label beside its row, the rows close together, columns named on top. */
  table?: GraphTable;
  /** The graph itself: 'error' when an edit can't be made. */
  container?: ElementState;
};

/**
 * Graph → scene for the `graph` renderer: nodes are cells at their `point` on the board, edges
 * are edge elements (with a weight when the graph is weighted, an arrowhead when directed), and
 * rows are cells in `row` slots under the board (meta `rows`).
 */
export function graphToScene(model: GraphModel, annotations: GraphAnnotations = {}): Scene {
  const stateOf = (id: string, fallback: ElementState) => annotations.highlight?.[id] ?? fallback;
  const nodes: SceneElement[] = model.nodes.map((node) => {
    const detail = annotations.details?.[node.id];
    return {
      kind: 'cell',
      id: node.id,
      value: node.label,
      ...(detail === undefined ? {} : { detail }),
      state: stateOf(node.id, annotations.allNodes ?? 'default'),
      slot: { type: 'point', x: node.x, y: node.y },
    };
  });
  const edges: SceneElement[] = model.edges.map((edge) => ({
    kind: 'edge',
    id: edge.id,
    from: edge.from,
    to: edge.to,
    directed: model.directed,
    state: stateOf(edge.id, annotations.allEdges ?? 'default'),
    ...(model.weighted ? { weight: String(edge.weight) } : {}),
  }));
  const rows = annotations.rows ?? [];
  const table = annotations.table;
  const rowCells: SceneElement[] = [...(table?.rows ?? []), ...rows].flatMap((row) =>
    row.cells.map((cell, index): SceneElement => ({
      kind: 'cell',
      id: cell.id,
      value: cell.value,
      ...(cell.detail === undefined ? {} : { detail: cell.detail }),
      state: cell.state ?? 'default',
      slot: { type: 'row', row: row.label, index },
    })),
  );
  const label = (id: string) => model.nodes.find((node) => node.id === id)?.label ?? '?';
  const columns = table?.columns;
  const numbered = rows.find((row) => row.indexLabels);
  return {
    renderer: 'graph',
    elements: [...nodes, ...edges, ...rowCells],
    meta: {
      nodes: model.nodes.length,
      edges: model.edges.length,
      directed: model.directed ? 'yes' : 'no',
      weighted: model.weighted ? 'yes' : 'no',
      // For the sandbox's stat strip.
      edgeKind: model.directed ? 'One-way' : 'Two-way',
      // For screen readers: every edge as "A–B" (or "A→B", with a weight if any).
      list: model.edges
        .map(
          (edge) =>
            `${label(edge.from)}${model.directed ? '→' : '–'}${label(edge.to)}${
              model.weighted ? ` (${edge.weight})` : ''
            }`,
        )
        .join(', '),
      container: annotations.container ?? 'default',
      ...(rows.length > 0 ? { rows: rows.map((row) => row.label).join('|') } : {}),
      ...(numbered
        ? { indexed: numbered.label, indexLabels: numbered.indexLabels!.join('|') }
        : {}),
      ...(table ? { table: table.rows.map((row) => row.label).join('|') } : {}),
      ...(columns && columns.length > 0 ? { columns: columns.join('|') } : {}),
      ...(table?.beside ? { tableSide: 'right' } : {}),
      ...(table?.beside && table.rowsBelow ? { rowsBelowTable: 'yes' } : {}),
    },
  };
}
