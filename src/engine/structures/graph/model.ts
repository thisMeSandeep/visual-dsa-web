/**
 * Graphs (ALGORITHM-CATALOG §7): nodes joined by edges, undirected or directed, with optional
 * weights. Nodes have a place on a board running from 0 to 1 each way, so a graph looks the same
 * every time and the editor can put a node where the learner tapped; the renderer scales the
 * board to its own size. Plain immutable data plus pure functions.
 */
import { config } from '@/config';

export type GraphNode = Readonly<{
  /** Stable across steps so the canvas can animate this exact node (never reused). */
  id: string;
  /** What's drawn in the circle: A, B, C… */
  label: string;
  /** Place on the board, 0 to 1 from left to right and top to bottom. */
  x: number;
  y: number;
}>;

export type GraphEdge = Readonly<{
  id: string;
  from: string;
  to: string;
  weight: number;
}>;

export type GraphModel = Readonly<{
  nodes: readonly GraphNode[];
  edges: readonly GraphEdge[];
  directed: boolean;
  weighted: boolean;
  /** Next node and edge id numbers; only ever grow. */
  nextNode: number;
  nextEdge: number;
}>;

const { maxNodes, minNodeGap, labels, weightRange, defaultWeight } = config.graph;

export const graphNodeId = (n: number) => `node-${n}`;
export const graphEdgeId = (n: number) => `edge-${n}`;

export const nodeById = (graph: GraphModel, id: string) =>
  graph.nodes.find((node) => node.id === id);
export const edgeById = (graph: GraphModel, id: string) =>
  graph.edges.find((edge) => edge.id === id);
export const nodeByLabel = (graph: GraphModel, label: string) =>
  graph.nodes.find((node) => node.label === label);

/** The edge joining two nodes, if any: either way round unless the graph is directed. */
export function edgeBetween(graph: GraphModel, from: string, to: string): GraphEdge | undefined {
  return graph.edges.find(
    (edge) =>
      (edge.from === from && edge.to === to) ||
      (!graph.directed && edge.from === to && edge.to === from),
  );
}

/** Neighbours of a node, in edge order: where its edges lead (both ends when undirected). */
export function neighbours(graph: GraphModel, id: string): string[] {
  return graph.edges.flatMap((edge) =>
    edge.from === id ? [edge.to] : !graph.directed && edge.to === id ? [edge.from] : [],
  );
}

/** A node's label by id, for captions. */
export const labelOf = (graph: GraphModel, id: string) => nodeById(graph, id)?.label ?? '?';

/** Labels as a caption list: "B, C, E", or "none". */
export const labelList = (graph: GraphModel, ids: readonly string[]) =>
  ids.length === 0 ? 'none' : ids.map((id) => labelOf(graph, id)).join(', ');

const byLabel = (graph: GraphModel) => (a: string, b: string) =>
  (nodeById(graph, a)?.label ?? '').localeCompare(nodeById(graph, b)?.label ?? '');

/**
 * Neighbours in label order (A before B), each once: the order searches take them in, as
 * textbooks do, so a search's path doesn't depend on the order edges were drawn.
 */
export function sortedNeighbours(graph: GraphModel, id: string): string[] {
  return [...new Set(neighbours(graph, id))].sort(byLabel(graph));
}

/** Node ids in label order. */
export const idsByLabel = (graph: GraphModel): string[] =>
  graph.nodes.map((node) => node.id).sort(byLabel(graph));

/** Edges coming into a node: its in-degree in a directed graph. */
export const inDegree = (graph: GraphModel, id: string) =>
  graph.edges.filter((edge) => edge.to === id).length;

const clampUnit = (value: number) => Math.min(1, Math.max(0, value));

/** Why a node can't go at (x, y), or undefined if it can. `ignore` is a node being moved. */
export function placementProblem(
  graph: GraphModel,
  x: number,
  y: number,
  ignore?: string,
): { reason: 'full' } | { reason: 'crowded'; near: string } | undefined {
  if (ignore === undefined && graph.nodes.length >= maxNodes) return { reason: 'full' };
  const near = graph.nodes.find(
    (node) => node.id !== ignore && Math.hypot(node.x - x, node.y - y) < minNodeGap,
  );
  return near ? { reason: 'crowded', near: near.label } : undefined;
}

export const nextLabel = (graph: GraphModel) =>
  [...labels].find((label) => !graph.nodes.some((node) => node.label === label));

/** The graph with a node at (x, y), clamped to the board. Callers check placementProblem first. */
export function withNode(graph: GraphModel, x: number, y: number): [GraphNode, GraphModel] {
  const node: GraphNode = {
    id: graphNodeId(graph.nextNode),
    label: nextLabel(graph) ?? String(graph.nextNode),
    x: clampUnit(x),
    y: clampUnit(y),
  };
  return [node, { ...graph, nodes: [...graph.nodes, node], nextNode: graph.nextNode + 1 }];
}

/** Why an edge from `from` to `to` can't be added, or undefined if it can. */
export function edgeProblem(
  graph: GraphModel,
  from: string,
  to: string,
): 'self' | 'exists' | undefined {
  if (from === to) return 'self';
  return edgeBetween(graph, from, to) ? 'exists' : undefined;
}

export function withEdge(
  graph: GraphModel,
  from: string,
  to: string,
  weight: number = defaultWeight,
): [GraphEdge, GraphModel] {
  const edge: GraphEdge = { id: graphEdgeId(graph.nextEdge), from, to, weight };
  return [edge, { ...graph, edges: [...graph.edges, edge], nextEdge: graph.nextEdge + 1 }];
}

/** The graph without node `id` and every edge touching it. */
export function withoutNode(graph: GraphModel, id: string): GraphModel {
  return {
    ...graph,
    nodes: graph.nodes.filter((node) => node.id !== id),
    edges: graph.edges.filter((edge) => edge.from !== id && edge.to !== id),
  };
}

export const withoutEdge = (graph: GraphModel, id: string): GraphModel => ({
  ...graph,
  edges: graph.edges.filter((edge) => edge.id !== id),
});

export const withMoved = (graph: GraphModel, id: string, x: number, y: number): GraphModel => ({
  ...graph,
  nodes: graph.nodes.map((node) =>
    node.id === id ? { ...node, x: clampUnit(x), y: clampUnit(y) } : node,
  ),
});

export const withWeight = (graph: GraphModel, id: string, weight: number): GraphModel => ({
  ...graph,
  edges: graph.edges.map((edge) => (edge.id === id ? { ...edge, weight } : edge)),
});

export const isWeight = (weight: number) =>
  Number.isInteger(weight) && weight >= weightRange.min && weight <= weightRange.max;

/**
 * Turning a graph undirected keeps one edge per pair of nodes (the first), since a→b and b→a
 * would be the same edge.
 */
export function withDirected(graph: GraphModel, directed: boolean): GraphModel {
  if (directed || !graph.directed) return { ...graph, directed };
  const seen = new Set<string>();
  const edges = graph.edges.filter((edge) => {
    const key = [edge.from, edge.to].sort().join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { ...graph, edges, directed };
}

export type GraphSpec = {
  /** Nodes by label, each with its place on the board. */
  nodes?: Readonly<Record<string, readonly [x: number, y: number]>>;
  /** Edges as "A-B" (or "A-B:4" with a weight, "A-B:-3" for a negative one). */
  edges?: readonly string[];
  directed?: boolean;
  weighted?: boolean;
};

/** A graph from a spec such as { nodes: { A: [0.2, 0.3] }, edges: ['A-B:4'] }. Throws RangeError. */
export function createGraph(spec: GraphSpec = {}): GraphModel {
  let graph: GraphModel = {
    nodes: [],
    edges: [],
    directed: spec.directed ?? false,
    weighted: spec.weighted ?? false,
    nextNode: 0,
    nextEdge: 0,
  };
  const entries = Object.entries(spec.nodes ?? {});
  if (entries.length > maxNodes) {
    throw new RangeError(`A graph here has at most ${maxNodes} nodes, got ${entries.length}`);
  }
  for (const [label, [x, y]] of entries) {
    if (![x, y].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)) {
      throw new RangeError(`Node ${label} must be placed between 0 and 1, got [${x}, ${y}]`);
    }
    const node: GraphNode = { id: graphNodeId(graph.nextNode), label, x, y };
    graph = { ...graph, nodes: [...graph.nodes, node], nextNode: graph.nextNode + 1 };
  }
  for (const text of spec.edges ?? []) {
    const match = /^([^-:\s]+)-([^-:\s]+)(?::(-?\d+))?$/.exec(text);
    const from = match && nodeByLabel(graph, match[1]!);
    const to = match && nodeByLabel(graph, match[2]!);
    if (!from || !to)
      throw new RangeError(`Edge "${text}" must join two nodes, as "A-B" or "A-B:4"`);
    const weight = match[3] === undefined ? defaultWeight : Number(match[3]);
    if (!isWeight(weight)) {
      throw new RangeError(
        `Edge "${text}" needs a weight from ${weightRange.min} to ${weightRange.max}`,
      );
    }
    const problem = edgeProblem(graph, from.id, to.id);
    if (problem)
      throw new RangeError(
        `Edge "${text}" ${problem === 'self' ? 'joins a node to itself' : 'is there twice'}`,
      );
    [, graph] = withEdge(graph, from.id, to.id, weight);
  }
  return graph;
}
