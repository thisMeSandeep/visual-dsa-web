/**
 * Topological sort with tracing (ALGORITHM-CATALOG G4): Kahn's algorithm. Each vertex shows its
 * in-degree (edges still coming in); vertices with none wait in the queue; taking one adds it to
 * the order and removes its edges, which may free others. Removed edges are dimmed. If the queue
 * empties before every vertex is taken, the rest are stuck behind a cycle.
 *
 * Code line ids must match the `@line` markers in the topological-sort code samples
 * (ARCHITECTURE §5.3): topo-count, topo-start, topo-take, topo-drop, topo-ready, topo-done,
 * topo-cycle. Caption keys: the `topo.*` keys in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import { emptyGraph } from './basics';
import { idsByLabel, inDegree, labelList, labelOf, sortedNeighbours, edgeBetween } from './model';
import type { GraphTracer } from './operations';
import type { GraphRow } from './to-scene';

export const TOPO_ROWS = { order: 'order', queue: 'queue' } as const;

/** A step error: topological order needs a directed graph. */
function needsDirected(t: GraphTracer): boolean {
  if (t.model.directed) return false;
  t.fail('topo.undirected', { key: 'topo.undirected' }, { annotations: { container: 'error' } });
  return true;
}

/** Each vertex's in-degree, one step each in label order, written into the vertex. */
export function inDegrees(t: GraphTracer): void {
  if (emptyGraph(t) || needsDirected(t)) return;
  const details: Record<string, string> = {};
  const done: Record<string, ElementState> = {};
  for (const id of idsByLabel(t.model)) {
    const count = inDegree(t.model, id);
    details[id] = String(count);
    t.count('reads');
    const highlight: Record<string, ElementState> = { ...done, [id]: 'active' };
    for (const edge of t.model.edges) if (edge.to === id) highlight[edge.id] = 'active';
    t.step({
      line: 'topo-count',
      caption: {
        key:
          count === 0 ? 'topo.indegree.zero' : count === 1 ? 'topo.indegree.one' : 'topo.indegree',
        params: { label: labelOf(t.model, id), count },
      },
      vars: { node: labelOf(t.model, id), indegree: count },
      annotations: { highlight, details: { ...details } },
    });
    done[id] = 'visited';
  }
  const ready = idsByLabel(t.model).filter((id) => inDegree(t.model, id) === 0);
  t.step({
    caption:
      ready.length === 0
        ? { key: 'topo.indegree.none' }
        : { key: 'topo.indegree.done', params: { list: labelList(t.model, ready) } },
    annotations: {
      details,
      highlight: Object.fromEntries(ready.map((id) => [id, 'found'])),
    },
  });
}

/** Kahn's algorithm: the order, or undefined when a cycle leaves vertices stuck. */
export function topoSort(t: GraphTracer): string[] | undefined {
  if (emptyGraph(t) || needsDirected(t)) return undefined;
  const indegree = new Map(idsByLabel(t.model).map((id) => [id, inDegree(t.model, id)]));
  const removed = new Set<string>();
  const order: string[] = [];
  const queue: string[] = [];

  const row = (label: string, ids: readonly string[], fresh: readonly string[] = []): GraphRow => ({
    label,
    cells: ids.map((id) => ({
      id: `${label}-${id}`,
      value: labelOf(t.model, id),
      ...(fresh.includes(id) ? { state: 'new' as const } : {}),
    })),
  });
  const look = ({
    current,
    edge,
    fresh = [],
    extra = {},
  }: {
    current?: string;
    edge?: string;
    fresh?: readonly string[];
    extra?: Readonly<Record<string, ElementState>>;
  }) => {
    const highlight: Record<string, ElementState> = {};
    for (const id of removed) highlight[id] = 'dimmed';
    for (const id of order) highlight[id] = 'visited';
    for (const id of queue) highlight[id] = 'new';
    if (current) highlight[current] = 'active';
    if (edge) highlight[edge] = 'active';
    Object.assign(highlight, extra);
    return {
      highlight,
      details: Object.fromEntries([...indegree].map(([id, n]) => [id, String(n)])),
      rows: [
        row(TOPO_ROWS.order, order, current && order.at(-1) === current ? [current] : []),
        row(TOPO_ROWS.queue, queue, fresh),
      ],
    };
  };

  t.count('reads', t.model.edges.length);
  t.step({
    line: 'topo-count',
    caption: { key: 'topo.start.count' },
    annotations: look({}),
  });
  for (const id of idsByLabel(t.model)) if (indegree.get(id) === 0) queue.push(id);
  t.count('writes', queue.length);
  t.step({
    line: 'topo-start',
    caption:
      queue.length === 0
        ? { key: 'topo.start.none' }
        : {
            key: queue.length === 1 ? 'topo.start.one' : 'topo.start',
            params: { list: labelList(t.model, queue) },
          },
    vars: { queue: labelList(t.model, queue) },
    annotations: look({ fresh: queue }),
  });

  while (queue.length > 0) {
    const id = queue.shift()!;
    order.push(id);
    const label = labelOf(t.model, id);
    t.step({
      line: 'topo-take',
      caption: { key: 'topo.take', params: { label } },
      vars: { node: label, order: labelList(t.model, order) },
      annotations: look({ current: id }),
    });
    for (const next of sortedNeighbours(t.model, id)) {
      const edge = edgeBetween(t.model, id, next)!;
      const left = indegree.get(next)! - 1;
      indegree.set(next, left);
      removed.add(edge.id);
      t.count('writes');
      const params = { from: label, to: labelOf(t.model, next), count: left };
      if (left === 0) {
        queue.push(next);
        t.step({
          line: 'topo-ready',
          caption: { key: 'topo.ready', params },
          vars: { node: label, next: params.to, indegree: left },
          annotations: look({ current: id, edge: edge.id, fresh: [next] }),
        });
      } else {
        t.step({
          line: 'topo-drop',
          caption: { key: left === 1 ? 'topo.drop.one' : 'topo.drop', params },
          vars: { node: label, next: params.to, indegree: left },
          annotations: look({ current: id, edge: edge.id }),
        });
      }
    }
  }

  const stuck = idsByLabel(t.model).filter((id) => !order.includes(id));
  if (stuck.length > 0) {
    const extra: Record<string, ElementState> = Object.fromEntries(
      stuck.map((id) => [id, 'error']),
    );
    for (const edge of t.model.edges) if (!removed.has(edge.id)) extra[edge.id] = 'error';
    t.step({
      line: 'topo-cycle',
      caption: { key: 'topo.cycle', params: { list: labelList(t.model, stuck) } },
      annotations: look({ extra }),
    });
    return undefined;
  }
  t.step({
    line: 'topo-done',
    caption: { key: 'topo.done', params: { order: labelList(t.model, order) } },
    annotations: look({}),
  });
  return order.map((id) => labelOf(t.model, id));
}
