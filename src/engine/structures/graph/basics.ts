/**
 * Graph basics with tracing (ALGORITHM-CATALOG G1): the parts of a graph, neighbours, degrees,
 * the adjacency list and matrix, and walks (paths and cycles). Code line ids must match the
 * `@line` markers in the graph-basics code samples (ARCHITECTURE §5.3).
 *
 * Code line ids used: neighbours, degree (neighbours, degrees); list-start, list-add (adjacency
 * list); matrix-start, matrix-set (adjacency matrix). Parts and walks run no code. Caption keys:
 * the `graph.*` keys in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import {
  edgeBetween,
  idsByLabel,
  inDegree,
  labelList,
  labelOf,
  neighbours,
  nodeByLabel,
  sortedNeighbours,
  type GraphEdge,
} from './model';
import type { GraphTracer } from './operations';
import type { GraphRow } from './to-scene';

const arrowOf = (t: GraphTracer) => (t.model.directed ? '→' : '–');

/** An error step: the graph has no nodes, so there's nothing to look at. */
export function emptyGraph(t: GraphTracer): boolean {
  if (t.model.nodes.length > 0) return false;
  t.fail('graph.empty', { key: 'graph.empty' }, { annotations: { container: 'error' } });
  return true;
}

/** The node labelled `label`, or an error step saying it isn't there. */
export function nodeNamed(t: GraphTracer, label: string): string | undefined {
  const found = nodeByLabel(t.model, label);
  if (!found) {
    t.fail(
      'graph.missing',
      { key: 'graph.missing', params: { label } },
      { annotations: { container: 'error' } },
    );
  }
  return found?.id;
}

const edgesTouching = (t: GraphTracer, id: string): GraphEdge[] =>
  t.model.edges.filter((edge) => edge.from === id || (!t.model.directed && edge.to === id));

/** Vertices, then edges: the two parts of every graph. */
export function parts(t: GraphTracer): void {
  if (emptyGraph(t)) return;
  t.step({
    caption: {
      key: 'graph.parts.vertices',
      params: { count: t.model.nodes.length, labels: labelList(t.model, idsByLabel(t.model)) },
    },
    annotations: { allNodes: 'active' },
  });
  const count = t.model.edges.length;
  t.step({
    caption: { key: count === 1 ? 'graph.parts.edge' : 'graph.parts.edges', params: { count } },
    annotations: { allEdges: 'active' },
  });
}

/** The nodes a node's edges lead to. */
export function showNeighbours(t: GraphTracer, label: string): void {
  if (emptyGraph(t)) return;
  const id = nodeNamed(t, label);
  if (!id) return;
  const next = sortedNeighbours(t.model, id);
  t.count('reads', next.length);
  const highlight: Record<string, ElementState> = { [id]: 'active' };
  for (const n of next) highlight[n] = 'new';
  for (const edge of edgesTouching(t, id)) highlight[edge.id] = 'active';
  t.step({
    line: 'neighbours',
    caption: {
      key:
        next.length === 0
          ? 'graph.neighbours.none'
          : t.model.directed
            ? 'graph.neighbours.directed'
            : 'graph.neighbours',
      params: { label, list: labelList(t.model, next) },
    },
    vars: { node: label, neighbours: next.length },
    annotations: { highlight },
  });
}

/**
 * Each node's degree, in label order, written into the node. A directed graph counts edges in
 * and out separately, written as in/out.
 */
export function degrees(t: GraphTracer): void {
  if (emptyGraph(t)) return;
  const { directed } = t.model;
  const details: Record<string, string> = {};
  const done: Record<string, ElementState> = {};
  let total = 0;
  for (const id of idsByLabel(t.model)) {
    const out = neighbours(t.model, id).length;
    const into = inDegree(t.model, id);
    t.count('reads');
    total += out;
    details[id] = directed ? `${into}/${out}` : String(out);
    const highlight: Record<string, ElementState> = { ...done, [id]: 'active' };
    for (const edge of t.model.edges) {
      if (edge.from === id || edge.to === id) highlight[edge.id] = 'active';
    }
    t.step({
      line: 'degree',
      caption: directed
        ? { key: 'graph.degree.directed', params: { label: labelOf(t.model, id), into, out } }
        : {
            key: out === 1 ? 'graph.degree.one' : 'graph.degree',
            params: { label: labelOf(t.model, id), degree: out },
          },
      vars: { node: labelOf(t.model, id), degree: directed ? `${into}/${out}` : out },
      annotations: { highlight, details: { ...details } },
    });
    done[id] = 'visited';
  }
  t.step({
    caption: {
      key: directed ? 'graph.degree.done.directed' : 'graph.degree.done',
      params: { total, edges: t.model.edges.length },
    },
    annotations: { allNodes: 'visited', details },
  });
}

/** One row per node, in label order, labelled with the node. */
const tableRows = (
  t: GraphTracer,
  cellsOf: (id: string) => GraphRow['cells'],
): readonly GraphRow[] =>
  idsByLabel(t.model).map((id) => ({ label: labelOf(t.model, id), cells: cellsOf(id) }));

/** Builds the adjacency list edge by edge: each edge adds an entry to its ends' lists. */
export function adjacencyList(t: GraphTracer): void {
  if (emptyGraph(t)) return;
  const { directed } = t.model;
  const lists = new Map<string, string[]>(t.model.nodes.map((node) => [node.id, []]));
  const cellId = (owner: string, entry: string) => `list-${owner}-${entry}`;
  const rows = (fresh: readonly string[]) =>
    tableRows(t, (id) =>
      (lists.get(id) ?? []).map((entry) => {
        const cell = cellId(id, entry);
        return {
          id: cell,
          value: labelOf(t.model, entry),
          state: fresh.includes(cell) ? 'new' : 'default',
        };
      }),
    );

  t.step({
    line: 'list-start',
    caption: { key: 'graph.list.start' },
    annotations: { table: { rows: rows([]) } },
  });
  for (const edge of t.model.edges) {
    lists.get(edge.from)!.push(edge.to);
    const fresh = [cellId(edge.from, edge.to)];
    if (!directed) {
      lists.get(edge.to)!.push(edge.from);
      fresh.push(cellId(edge.to, edge.from));
    }
    t.count('writes', fresh.length);
    t.step({
      line: 'list-add',
      caption: {
        key: directed ? 'graph.list.add.directed' : 'graph.list.add',
        params: { from: labelOf(t.model, edge.from), to: labelOf(t.model, edge.to) },
      },
      annotations: {
        highlight: { [edge.id]: 'active', [edge.from]: 'active', [edge.to]: 'active' },
        table: { rows: rows(fresh) },
      },
    });
  }
  const entries = [...lists.values()].reduce((sum, list) => sum + list.length, 0);
  t.step({
    caption: {
      key: t.model.weighted ? 'graph.list.done.weighted' : 'graph.list.done',
      params: { entries, edges: t.model.edges.length },
    },
    annotations: { table: { rows: rows([]) } },
  });
}

/** Builds the adjacency matrix edge by edge: each edge fills its cell (both, if undirected). */
export function adjacencyMatrix(t: GraphTracer): void {
  if (emptyGraph(t)) return;
  const { directed, weighted } = t.model;
  const ids = idsByLabel(t.model);
  const cells = new Map<string, string>();
  const key = (row: string, column: string) => `matrix-${row}-${column}`;
  const rows = (fresh: readonly string[]) =>
    tableRows(t, (row) =>
      ids.map((column) => {
        const id = key(row, column);
        const value = cells.get(id);
        return {
          id,
          value: value ?? '0',
          state: fresh.includes(id) ? 'new' : value === undefined ? 'default' : 'visited',
        };
      }),
    );
  const columns = ids.map((id) => labelOf(t.model, id));

  t.step({
    line: 'matrix-start',
    caption: { key: 'graph.matrix.start', params: { n: ids.length } },
    annotations: { table: { rows: rows([]), columns } },
  });
  for (const edge of t.model.edges) {
    const value = weighted ? String(edge.weight) : '1';
    const fresh = [key(edge.from, edge.to)];
    if (!directed) fresh.push(key(edge.to, edge.from));
    for (const id of fresh) cells.set(id, value);
    t.count('writes', fresh.length);
    t.step({
      line: 'matrix-set',
      caption: {
        key: directed ? 'graph.matrix.set.directed' : 'graph.matrix.set',
        params: { from: labelOf(t.model, edge.from), to: labelOf(t.model, edge.to), value },
      },
      annotations: {
        highlight: { [edge.id]: 'active', [edge.from]: 'active', [edge.to]: 'active' },
        table: { rows: rows(fresh), columns },
      },
    });
  }
  t.step({
    caption: {
      key: 'graph.matrix.done',
      params: { n: ids.length, cells: ids.length * ids.length, edges: t.model.edges.length },
    },
    annotations: { table: { rows: rows([]), columns } },
  });
}

/**
 * Follows edges through the nodes named, one step per edge, then says what the walk was: a path
 * (no node twice), a cycle (back at the start, no edge or node used twice) or neither.
 */
export function walk(t: GraphTracer, through: readonly string[]): void {
  if (emptyGraph(t)) return;
  if (through.length < 2) {
    t.fail('graph.walk.short', { key: 'graph.walk.short' }, { annotations: {} });
    return;
  }
  const ids: string[] = [];
  for (const label of through) {
    const id = nodeNamed(t, label);
    if (!id) return;
    ids.push(id);
  }
  const arrow = arrowOf(t);
  const nodes: string[] = [ids[0]!];
  const edges: string[] = [];
  const trail = () => {
    const highlight: Record<string, ElementState> = {};
    for (const id of nodes) highlight[id] = 'visited';
    for (const id of edges) highlight[id] = 'visited';
    highlight[nodes.at(-1)!] = 'active';
    return highlight;
  };
  t.step({
    caption: { key: 'graph.walk.start', params: { label: through[0]! } },
    annotations: { highlight: trail() },
  });
  for (let i = 1; i < ids.length; i++) {
    const from = ids[i - 1]!;
    const to = ids[i]!;
    const edge = edgeBetween(t.model, from, to);
    if (!edge) {
      t.fail(
        'graph.walk.missing',
        {
          key: 'graph.walk.missing',
          params: { from: labelOf(t.model, from), to: labelOf(t.model, to), arrow },
        },
        { annotations: { highlight: { ...trail(), [to]: 'error' } } },
      );
      return;
    }
    t.count('reads');
    nodes.push(to);
    edges.push(edge.id);
    t.step({
      caption: {
        key: 'graph.walk.step',
        params: { from: labelOf(t.model, from), to: labelOf(t.model, to), arrow },
      },
      annotations: { highlight: { ...trail(), [edge.id]: 'active' } },
    });
  }

  const hops = edges.length;
  const total = edges.reduce(
    (sum, id) => sum + (t.model.edges.find((e) => e.id === id)?.weight ?? 0),
    0,
  );
  const closed = ids[0] === ids.at(-1);
  const inner = closed ? ids.slice(1) : ids;
  const distinctNodes = new Set(inner).size === inner.length;
  const distinctEdges = new Set(edges).size === edges.length;
  const all = (state: ElementState) =>
    Object.fromEntries([...nodes, ...edges].map((id) => [id, state]));
  // No edge twice also rules out going there and straight back along one undirected edge.
  if (closed && distinctNodes && distinctEdges) {
    t.step({
      caption: { key: 'graph.walk.cycle', params: { label: through[0]!, count: hops } },
      annotations: { highlight: all('found') },
    });
  } else if (!closed && distinctNodes) {
    t.step({
      caption: {
        key: t.model.weighted
          ? 'graph.walk.path.weighted'
          : hops === 1
            ? 'graph.walk.path.one'
            : 'graph.walk.path',
        params: { from: through[0]!, to: through.at(-1)!, count: hops, total },
      },
      annotations: { highlight: all('found') },
    });
  } else {
    t.step({
      caption: { key: 'graph.walk.repeats' },
      annotations: { highlight: all('visited') },
    });
  }
}
