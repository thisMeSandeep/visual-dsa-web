/**
 * Graph edits with tracing (F-604): the graph editor's actions, and what lessons use to build a
 * graph in front of the learner. Each edit is one step showing the change, or an error step
 * saying why it can't be made. Nodes are named by label (A, B…), edges by their two ends.
 * Caption keys: the `graph.*` keys in content/captions.ts. Edits run no code, so they have no
 * code lines. traceGraph also runs the graph topics' operations: basics.ts (neighbours, degrees,
 * adjacency list and matrix, walks), search.ts (BFS, DFS, cycles, components), topo.ts
 * (topological sort), dijkstra.ts (shortest weighted paths) mst.ts (minimum spanning trees)
 * and groups.ts (union-find).
 */
import { config } from '@/config';

import { runTrace, type Tracer } from '../../core/tracer';
import type { Caption, Trace } from '../../core/types';
import { adjacencyList, adjacencyMatrix, degrees, parts, showNeighbours, walk } from './basics';
import { describeGraph } from './describe';
import { cheapestPath, dijkstra, distanceTable } from './dijkstra';
import { countGroups, extraEdge } from './groups';
import { kruskal, prim } from './mst';
import {
  edgeBetween,
  edgeProblem,
  isWeight,
  labelOf,
  nodeByLabel,
  placementProblem,
  withDirected,
  withEdge,
  withMoved,
  withNode,
  withoutEdge,
  withoutNode,
  withWeight,
  type GraphEdge,
  type GraphModel,
} from './model';
import {
  bfs,
  bfsTree,
  components,
  dfs,
  dfsIterative,
  findCycle,
  levels,
  shortestPath,
} from './search';
import { graphToScene, type GraphAnnotations } from './to-scene';
import { inDegrees, topoSort } from './topo';

export type GraphTracer = Tracer<GraphModel, GraphAnnotations>;

const { maxNodes, weightRange } = config.graph;

const arrow = (graph: GraphModel) => (graph.directed ? '→' : '–');

function refuse(
  t: GraphTracer,
  code: string,
  caption: Caption,
  highlight: Record<string, 'error'> = {},
) {
  t.fail(code, caption, { annotations: { highlight, container: 'error' } });
}

/** The node labelled `label`, or an error step saying it isn't there. */
function node(t: GraphTracer, label: string) {
  const found = nodeByLabel(t.model, label);
  if (!found) refuse(t, 'graph.missing', { key: 'graph.missing', params: { label } });
  return found;
}

/** The edge between two labelled nodes, or an error step. */
function edge(t: GraphTracer, from: string, to: string): GraphEdge | undefined {
  const a = node(t, from);
  const b = a && node(t, to);
  if (!a || !b) return undefined;
  const found = edgeBetween(t.model, a.id, b.id);
  if (!found) {
    refuse(t, 'graph.edge.missing', {
      key: 'graph.edge.missing',
      params: { from, to, arrow: arrow(t.model) },
    });
  }
  return found;
}

export function addNode(t: GraphTracer, x: number, y: number): string | undefined {
  const problem = placementProblem(t.model, x, y);
  if (problem?.reason === 'full') {
    refuse(t, 'graph.full', { key: 'graph.full', params: { limit: maxNodes } });
    return undefined;
  }
  if (problem?.reason === 'crowded') {
    const near = nodeByLabel(t.model, problem.near)!;
    refuse(
      t,
      'graph.crowded',
      { key: 'graph.crowded', params: { near: problem.near } },
      { [near.id]: 'error' },
    );
    return undefined;
  }
  let created: { id: string; label: string } | undefined;
  t.update((graph) => {
    const [made, next] = withNode(graph, x, y);
    created = made;
    return next;
  });
  t.count('writes');
  t.step({
    caption: { key: 'graph.node.added', params: { label: created!.label } },
    annotations: { highlight: { [created!.id]: 'new' } },
  });
  return created!.label;
}

export function addEdge(t: GraphTracer, from: string, to: string): void {
  const a = node(t, from);
  const b = a && node(t, to);
  if (!a || !b) return;
  const problem = edgeProblem(t.model, a.id, b.id);
  if (problem) {
    refuse(
      t,
      `graph.edge.${problem}`,
      { key: `graph.edge.${problem}`, params: { from, to, arrow: arrow(t.model) } },
      { [a.id]: 'error', ...(problem === 'self' ? {} : { [b.id]: 'error' }) },
    );
    return;
  }
  let created: GraphEdge | undefined;
  t.update((graph) => {
    const [made, next] = withEdge(graph, a.id, b.id);
    created = made;
    return next;
  });
  t.count('writes');
  t.step({
    caption: {
      key: t.model.weighted ? 'graph.edge.added.weighted' : 'graph.edge.added',
      params: { from, to, arrow: arrow(t.model), weight: created!.weight },
    },
    annotations: { highlight: { [created!.id]: 'new' } },
  });
}

export function removeNode(t: GraphTracer, label: string): void {
  const found = node(t, label);
  if (!found) return;
  const touching = t.model.edges.filter((e) => e.from === found.id || e.to === found.id).length;
  t.update((graph) => withoutNode(graph, found.id));
  t.count('writes', 1 + touching);
  t.step({
    caption: {
      key:
        touching === 0
          ? 'graph.node.removed'
          : touching === 1
            ? 'graph.node.removed.edge'
            : 'graph.node.removed.edges',
      params: { label, edges: touching },
    },
  });
}

export function removeEdge(t: GraphTracer, from: string, to: string): void {
  const found = edge(t, from, to);
  if (!found) return;
  t.update((graph) => withoutEdge(graph, found.id));
  t.count('writes');
  t.step({ caption: { key: 'graph.edge.removed', params: { from, to, arrow: arrow(t.model) } } });
}

export function moveNode(t: GraphTracer, label: string, x: number, y: number): void {
  const found = node(t, label);
  if (!found) return;
  const problem = placementProblem(t.model, x, y, found.id);
  if (problem?.reason === 'crowded') {
    const near = nodeByLabel(t.model, problem.near)!;
    refuse(
      t,
      'graph.crowded',
      { key: 'graph.crowded', params: { near: problem.near } },
      { [near.id]: 'error' },
    );
    return;
  }
  t.update((graph) => withMoved(graph, found.id, x, y));
  t.count('writes');
  t.step({
    caption: { key: 'graph.node.moved', params: { label } },
    annotations: { highlight: { [found.id]: 'active' } },
  });
}

export function setWeight(t: GraphTracer, from: string, to: string, weight: number): void {
  const found = edge(t, from, to);
  if (!found) return;
  if (!isWeight(weight)) {
    refuse(
      t,
      'graph.weight.bad',
      { key: 'graph.weight.bad', params: { ...weightRange, weight } },
      {
        [found.id]: 'error',
      },
    );
    return;
  }
  t.update((graph) => withWeight(graph, found.id, weight));
  t.count('writes');
  t.step({
    caption: { key: 'graph.weight.set', params: { from, to, arrow: arrow(t.model), weight } },
    annotations: { highlight: { [found.id]: 'new' } },
  });
}

export function setDirected(t: GraphTracer, directed: boolean): void {
  const before = t.model.edges.length;
  t.update((graph) => withDirected(graph, directed));
  const merged = before - t.model.edges.length;
  t.step({
    caption: {
      key: directed
        ? 'graph.directed.on'
        : merged > 0
          ? 'graph.directed.off.merged'
          : 'graph.directed.off',
      params: { merged },
    },
  });
}

export function setWeighted(t: GraphTracer, weighted: boolean): void {
  t.update((graph) => ({ ...graph, weighted }));
  t.step({ caption: { key: weighted ? 'graph.weighted.on' : 'graph.weighted.off' } });
}

export type GraphOperation =
  | { type: 'addNode'; x: number; y: number }
  | { type: 'addEdge'; from: string; to: string }
  | { type: 'removeNode'; node: string }
  | { type: 'removeEdge'; from: string; to: string }
  | { type: 'moveNode'; node: string; x: number; y: number }
  | { type: 'setWeight'; from: string; to: string; weight: number }
  | { type: 'setDirected'; directed: boolean }
  | { type: 'setWeighted'; weighted: boolean }
  // Graph basics (basics.ts)
  | { type: 'parts' }
  | { type: 'neighbours'; from: string }
  | { type: 'degrees' }
  | { type: 'adjacencyList' }
  | { type: 'adjacencyMatrix' }
  | { type: 'walk'; through: readonly string[] }
  // Searches (search.ts)
  | { type: 'bfs'; from: string }
  | { type: 'path'; from: string; to: string }
  | { type: 'levels'; from: string }
  | { type: 'bfsTree'; from: string }
  | { type: 'dfs'; from: string }
  | { type: 'dfsIterative'; from: string }
  | { type: 'cycle' }
  | { type: 'components' }
  // Topological sort (topo.ts) and Dijkstra (dijkstra.ts)
  | { type: 'inDegrees' }
  | { type: 'topoSort' }
  | { type: 'distanceTable'; from: string }
  | { type: 'dijkstra'; from: string }
  | { type: 'cheapestPath'; from: string; to: string }
  /** The cheapest path read from a finished run: the search itself isn't shown. */
  | { type: 'readPath'; from: string; to: string }
  // Minimum spanning trees (mst.ts)
  | { type: 'prim'; from: string }
  | { type: 'kruskal' }
  // Union-find (groups.ts)
  | { type: 'countGroups' }
  | { type: 'extraEdge' };

/** What an operation returns: an added node's label, a path, a cycle, a component count. */
export type GraphResult = string | readonly string[] | number | undefined;

/** Runs one edit on `model`: the trace to play, and the graph to continue from. */
export function traceGraph(
  model: GraphModel,
  operation: GraphOperation,
): { trace: Trace<GraphResult>; model: GraphModel } {
  return runTrace(
    { operation: `graph.${operation.type}`, model, toScene: graphToScene, describe: describeGraph },
    (t): GraphResult => {
      switch (operation.type) {
        case 'addNode':
          return addNode(t, operation.x, operation.y);
        case 'addEdge':
          addEdge(t, operation.from, operation.to);
          return undefined;
        case 'removeNode':
          removeNode(t, operation.node);
          return undefined;
        case 'removeEdge':
          removeEdge(t, operation.from, operation.to);
          return undefined;
        case 'moveNode':
          moveNode(t, operation.node, operation.x, operation.y);
          return undefined;
        case 'setWeight':
          setWeight(t, operation.from, operation.to, operation.weight);
          return undefined;
        case 'setDirected':
          setDirected(t, operation.directed);
          return undefined;
        case 'setWeighted':
          setWeighted(t, operation.weighted);
          return undefined;
        case 'parts':
          parts(t);
          return undefined;
        case 'neighbours':
          showNeighbours(t, operation.from);
          return undefined;
        case 'degrees':
          degrees(t);
          return undefined;
        case 'adjacencyList':
          adjacencyList(t);
          return undefined;
        case 'adjacencyMatrix':
          adjacencyMatrix(t);
          return undefined;
        case 'walk':
          walk(t, operation.through);
          return undefined;
        case 'bfs':
          return bfs(t, operation.from)?.search.order.map((id) => labelOf(t.model, id));
        case 'path':
          return shortestPath(t, operation.from, operation.to);
        case 'levels':
          levels(t, operation.from);
          return undefined;
        case 'bfsTree':
          bfsTree(t, operation.from);
          return undefined;
        case 'dfs':
          dfs(t, operation.from);
          return undefined;
        case 'dfsIterative':
          dfsIterative(t, operation.from);
          return undefined;
        case 'cycle':
          return findCycle(t);
        case 'components':
          return components(t);
        case 'inDegrees':
          inDegrees(t);
          return undefined;
        case 'topoSort':
          return topoSort(t);
        case 'distanceTable':
          distanceTable(t, operation.from);
          return undefined;
        case 'dijkstra':
          dijkstra(t, operation.from);
          return undefined;
        case 'cheapestPath':
          return cheapestPath(t, operation.from, operation.to);
        case 'readPath':
          return cheapestPath(t, operation.from, operation.to, true);
        case 'prim':
          return prim(t, operation.from);
        case 'kruskal':
          return kruskal(t);
        case 'countGroups':
          return countGroups(t);
        case 'extraEdge':
          return extraEdge(t);
      }
    },
  );
}
