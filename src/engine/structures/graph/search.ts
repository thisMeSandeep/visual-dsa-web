/**
 * Graph searches with tracing (ALGORITHM-CATALOG G2, G3). Neighbours are taken in label order,
 * as textbooks do. A node turns `visited` once the search has seen it, the node being worked on
 * is `active`, and the edges a search found new nodes through (its tree) turn `visited` too.
 * Rows under the graph show the visit order and the queue or stack doing the work.
 *
 * Code line ids must match the `@line` markers in each topic's code samples (ARCHITECTURE §5.3):
 * - breadth-first-search: bfs-start, bfs-dequeue, bfs-found, bfs-skip, bfs-discover (bfs, path),
 *   path-none, path-back (path). Levels and the BFS tree run no code of their own.
 * - depth-first-search: dfs-visit, dfs-skip, dfs-recurse, dfs-return (dfs); iter-start,
 *   iter-skip, iter-visit, iter-push (dfsIterative); cycle-start, cycle-visit, cycle-parent,
 *   cycle-found, cycle-recurse, cycle-done, cycle-none (cycle); comp-start, comp-visit,
 *   comp-done (components).
 *
 * Caption keys: the `graph.*` keys in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import { emptyGraph, nodeNamed } from './basics';
import { edgeBetween, idsByLabel, labelList, labelOf, sortedNeighbours } from './model';
import type { GraphTracer } from './operations';
import type { GraphAnnotations, GraphRow } from './to-scene';

/** Row labels, as drawn. */
export const ROW_LABELS = {
  order: 'visit order',
  queue: 'queue',
  stack: 'stack',
  calls: 'call stack',
  path: 'path',
} as const;

/** What a search has found so far, turned into a step's highlights. */
class Search {
  readonly seen = new Set<string>();
  readonly order: string[] = [];
  readonly tree = new Set<string>();
  readonly details: Record<string, string> = {};

  constructor(private readonly t: GraphTracer) {}

  /** The edge between two nodes (it exists: searches only follow edges). */
  edge(from: string, to: string): string {
    return edgeBetween(this.t.model, from, to)!.id;
  }

  label(id: string) {
    return labelOf(this.t.model, id);
  }

  /** Seen nodes and tree edges `visited`, then the current node and edge `active`. */
  look({
    current,
    edge,
    fresh,
    rows = [],
    extra = {},
  }: {
    current?: string;
    edge?: string;
    /** A node just discovered: `new` for this step. */
    fresh?: string;
    rows?: readonly GraphRow[];
    extra?: Readonly<Record<string, ElementState>>;
  }): GraphAnnotations {
    const highlight: Record<string, ElementState> = {};
    for (const id of this.seen) highlight[id] = 'visited';
    for (const id of this.tree) highlight[id] = 'visited';
    if (fresh) highlight[fresh] = 'new';
    if (current) highlight[current] = 'active';
    if (edge) highlight[edge] = 'active';
    Object.assign(highlight, extra);
    return { highlight, details: { ...this.details }, rows };
  }

  /** A row of nodes, each cell id prefixed so the same node can be in two rows. */
  row(label: string, ids: readonly string[], fresh?: string): GraphRow {
    return {
      label,
      cells: ids.map((id) => ({
        id: `${label}-${id}`,
        value: this.label(id),
        ...(id === fresh ? { state: 'new' as const } : {}),
      })),
    };
  }

  orderRow(fresh?: string) {
    return this.row(ROW_LABELS.order, this.order, fresh);
  }

  /** Nodes no search from here reached, as a caption list. */
  unreached(): string[] {
    return idsByLabel(this.t.model).filter((id) => !this.seen.has(id));
  }
}

type BfsResult = { search: Search; parent: Map<string, string>; reached: boolean };

/**
 * Breadth-first search from `from`: a queue hands out nodes in the order they were found, so
 * the search spreads out level by level. Each node's distance (edges from the start) is written
 * in it. With a `target`, it stops when it takes the target off the queue.
 */
export function bfs(t: GraphTracer, from: string, target?: string): BfsResult | undefined {
  if (emptyGraph(t)) return undefined;
  const start = nodeNamed(t, from);
  const goal = target === undefined ? undefined : nodeNamed(t, target);
  if (!start || (target !== undefined && !goal)) return undefined;

  const search = new Search(t);
  const parent = new Map<string, string>();
  const distance = new Map<string, number>([[start, 0]]);
  const queue = [start];
  search.seen.add(start);
  search.details[start] = '0';
  t.count('writes');
  const rows = (fresh?: string) => [search.orderRow(), search.row(ROW_LABELS.queue, queue, fresh)];
  t.step({
    line: 'bfs-start',
    caption: { key: 'graph.bfs.start', params: { label: from } },
    vars: { queue: from },
    annotations: search.look({ current: start, rows: rows(start) }),
  });

  while (queue.length > 0) {
    const id = queue.shift()!;
    search.order.push(id);
    t.count('reads');
    const next = sortedNeighbours(t.model, id);
    const label = search.label(id);
    t.step({
      line: 'bfs-dequeue',
      caption: {
        key: next.length === 0 ? 'graph.bfs.dequeue.none' : 'graph.bfs.dequeue',
        params: { label, distance: distance.get(id)! },
      },
      vars: { node: label, queue: labelList(t.model, queue) },
      annotations: search.look({
        current: id,
        rows: [search.orderRow(id), search.row(ROW_LABELS.queue, queue)],
      }),
    });
    if (id === goal) {
      t.step({
        line: 'bfs-found',
        caption: { key: 'graph.bfs.found', params: { label } },
        annotations: search.look({ current: id, rows: rows() }),
      });
      return { search, parent, reached: true };
    }
    for (const n of next) {
      t.count('comparisons');
      const edge = search.edge(id, n);
      if (search.seen.has(n)) {
        t.step({
          line: 'bfs-skip',
          caption: { key: 'graph.bfs.skip', params: { label: search.label(n) } },
          vars: { node: label, next: search.label(n) },
          annotations: search.look({ current: id, edge, rows: rows() }),
        });
        continue;
      }
      search.seen.add(n);
      search.tree.add(edge);
      parent.set(n, id);
      distance.set(n, distance.get(id)! + 1);
      search.details[n] = String(distance.get(n));
      queue.push(n);
      t.count('writes');
      t.step({
        line: 'bfs-discover',
        caption: {
          key: 'graph.bfs.discover',
          params: { label: search.label(n), distance: distance.get(n)! },
        },
        vars: { node: label, next: search.label(n), queue: labelList(t.model, queue) },
        annotations: search.look({ current: id, edge, fresh: n, rows: rows(n) }),
      });
    }
  }

  if (goal === undefined) {
    const missed = search.unreached();
    t.step({
      caption:
        missed.length === 0
          ? { key: 'graph.bfs.done', params: { order: labelList(t.model, search.order) } }
          : {
              key: 'graph.bfs.done.unreached',
              params: { missed: labelList(t.model, missed), label: from },
            },
      annotations: search.look({ rows: rows() }),
    });
  }
  return { search, parent, reached: false };
}

/** The fewest-edges path from `from` to `to`: a BFS that stops at `to`, then back up parents. */
export function shortestPath(t: GraphTracer, from: string, to: string): string[] | undefined {
  if (from === to && nodeByLabelExists(t, from)) {
    const id = nodeNamed(t, from)!;
    t.step({
      caption: { key: 'graph.path.same', params: { label: from } },
      annotations: { highlight: { [id]: 'found' }, details: { [id]: '0' } },
    });
    return [from];
  }
  const result = bfs(t, from, to);
  if (!result) return undefined;
  const { search, parent } = result;
  const goal = nodeNamed(t, to)!;
  const order = search.orderRow();
  if (!result.reached) {
    t.step({
      line: 'path-none',
      caption: { key: 'graph.path.none', params: { from, to } },
      annotations: search.look({ rows: [order], extra: { [goal]: 'error' } }),
    });
    return undefined;
  }

  const path = [goal];
  const found: Record<string, ElementState> = { [goal]: 'found' };
  while (parent.has(path[0]!)) {
    const child = path[0]!;
    const up = parent.get(child)!;
    path.unshift(up);
    found[up] = 'found';
    found[search.edge(up, child)] = 'found';
    t.step({
      line: 'path-back',
      caption: {
        key: 'graph.path.back',
        params: { label: search.label(child), parent: search.label(up) },
      },
      annotations: search.look({
        rows: [order, search.row(ROW_LABELS.path, path)],
        extra: found,
      }),
    });
  }
  const labels = path.map((id) => search.label(id));
  t.step({
    caption: {
      key: path.length === 2 ? 'graph.path.done.one' : 'graph.path.done',
      params: { path: labels.join(' → '), count: path.length - 1 },
    },
    annotations: search.look({ rows: [order, search.row(ROW_LABELS.path, path)], extra: found }),
  });
  return labels;
}

const nodeByLabelExists = (t: GraphTracer, label: string) =>
  t.model.nodes.some((node) => node.label === label);

/** BFS run out of sight: each reached node's distance and parent. */
function distances(t: GraphTracer, start: string) {
  const distance = new Map<string, number>([[start, 0]]);
  const parent = new Map<string, string>();
  const queue = [start];
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const n of sortedNeighbours(t.model, id)) {
      if (distance.has(n)) continue;
      distance.set(n, distance.get(id)! + 1);
      parent.set(n, id);
      queue.push(n);
    }
  }
  return { distance, parent };
}

/** The levels BFS finds, one step each: every node one edge further from the start. */
export function levels(t: GraphTracer, from: string): void {
  if (emptyGraph(t)) return;
  const start = nodeNamed(t, from);
  if (!start) return;
  const { distance } = distances(t, start);
  const deepest = Math.max(...distance.values());
  const details: Record<string, string> = {};
  const highlight: Record<string, ElementState> = {};
  for (let level = 0; level <= deepest; level++) {
    const ids = idsByLabel(t.model).filter((id) => distance.get(id) === level);
    for (const id of Object.keys(highlight)) highlight[id] = 'visited';
    for (const id of ids) {
      highlight[id] = 'active';
      details[id] = String(level);
    }
    t.count('reads', ids.length);
    t.step({
      caption:
        level === 0
          ? { key: 'graph.levels.start', params: { label: from } }
          : {
              key: level === 1 ? 'graph.levels.one' : 'graph.levels.next',
              params: { level, list: labelList(t.model, ids), label: from },
            },
      annotations: { highlight: { ...highlight }, details: { ...details } },
    });
  }
  const missed = idsByLabel(t.model).filter((id) => !distance.has(id));
  t.step({
    caption:
      missed.length === 0
        ? { key: 'graph.levels.done' }
        : {
            key: 'graph.levels.unreached',
            params: { missed: labelList(t.model, missed), label: from },
          },
    annotations: {
      highlight: Object.fromEntries([...distance.keys()].map((id) => [id, 'visited'])),
      details,
    },
  });
}

/** The tree of edges BFS found nodes through, then the edges it didn't need. */
export function bfsTree(t: GraphTracer, from: string): void {
  if (emptyGraph(t)) return;
  const start = nodeNamed(t, from);
  if (!start) return;
  const { distance, parent } = distances(t, start);
  const tree = new Set([...parent].map(([child, up]) => edgeBetween(t.model, up, child)!.id));
  const details = Object.fromEntries([...distance].map(([id, d]) => [id, String(d)]));
  const highlight: Record<string, ElementState> = {};
  for (const id of distance.keys()) highlight[id] = 'visited';
  for (const id of tree) highlight[id] = 'visited';
  highlight[start] = 'active';
  t.step({
    caption: { key: 'graph.tree.edges', params: { count: tree.size, label: from } },
    annotations: { highlight, details },
  });
  const others = t.model.edges.filter((edge) => !tree.has(edge.id)).length;
  t.step({
    caption: {
      key:
        others === 0
          ? 'graph.tree.others.none'
          : others === 1
            ? 'graph.tree.others.one'
            : 'graph.tree.others',
      params: { count: others, label: from },
    },
    annotations: { highlight, details, allEdges: 'dimmed' },
  });
}

/**
 * Depth-first search from `from`, recursively: go to the first unvisited neighbour, and the
 * first of its, until there's nowhere new to go; then back up (backtrack) and try the next.
 * The call stack row shows the calls waiting to finish.
 */
export function dfs(t: GraphTracer, from: string): void {
  if (emptyGraph(t)) return;
  const start = nodeNamed(t, from);
  if (!start) return;
  const search = new Search(t);
  const calls: string[] = [];
  const rows = (fresh?: string) => [
    search.orderRow(fresh),
    search.row(ROW_LABELS.calls, calls, fresh),
  ];

  const visit = (id: string) => {
    search.seen.add(id);
    search.order.push(id);
    calls.push(id);
    t.count('writes');
    const label = search.label(id);
    t.step({
      line: 'dfs-visit',
      caption: { key: id === start ? 'graph.dfs.start' : 'graph.dfs.visit', params: { label } },
      vars: { node: label },
      annotations: search.look({ current: id, rows: rows(id) }),
    });
    for (const n of sortedNeighbours(t.model, id)) {
      t.count('comparisons');
      const edge = search.edge(id, n);
      if (search.seen.has(n)) {
        t.step({
          line: 'dfs-skip',
          caption: { key: 'graph.dfs.skip', params: { label: search.label(n) } },
          vars: { node: label, next: search.label(n) },
          annotations: search.look({ current: id, edge, rows: rows() }),
        });
        continue;
      }
      search.tree.add(edge);
      t.step({
        line: 'dfs-recurse',
        caption: { key: 'graph.dfs.deeper', params: { label: search.label(n) } },
        vars: { node: label, next: search.label(n) },
        annotations: search.look({ current: id, edge, rows: rows() }),
      });
      visit(n);
    }
    calls.pop();
    const back = calls.at(-1);
    t.step({
      line: 'dfs-return',
      caption: back
        ? { key: 'graph.dfs.back', params: { label, back: search.label(back) } }
        : { key: 'graph.dfs.finish', params: { label } },
      annotations: search.look({ current: back ?? id, rows: rows() }),
    });
  };
  visit(start);

  const missed = search.unreached();
  t.step({
    caption:
      missed.length === 0
        ? { key: 'graph.dfs.done', params: { order: labelList(t.model, search.order) } }
        : {
            key: 'graph.dfs.done.unreached',
            params: { missed: labelList(t.model, missed), label: from },
          },
    annotations: search.look({ rows: rows() }),
  });
}

/**
 * Depth-first search with a stack of its own instead of recursion. Popping a node visits it
 * (or skips it, if it was visited since it was pushed); its unvisited neighbours are pushed
 * last first, so the first one comes off next, as recursion would take it.
 */
export function dfsIterative(t: GraphTracer, from: string): void {
  if (emptyGraph(t)) return;
  const start = nodeNamed(t, from);
  if (!start) return;
  const search = new Search(t);
  // Each push gets its own cell id: a node can be on the stack more than once.
  const stack: { id: string; push: number }[] = [];
  let pushes = 0;
  const push = (id: string) => {
    stack.push({ id, push: pushes++ });
    t.count('writes');
  };
  const rows = (fresh: readonly string[] = []) => [
    search.orderRow(),
    {
      label: ROW_LABELS.stack,
      cells: stack.map((entry) => ({
        id: `${ROW_LABELS.stack}-${entry.push}`,
        value: search.label(entry.id),
        ...(fresh.includes(entry.id) ? { state: 'new' as const } : {}),
      })),
    },
  ];

  push(start);
  t.step({
    line: 'iter-start',
    caption: { key: 'graph.iter.start', params: { label: from } },
    vars: { stack: from },
    annotations: search.look({ fresh: start, rows: rows([start]) }),
  });
  while (stack.length > 0) {
    const { id } = stack.pop()!;
    const label = search.label(id);
    t.count('reads');
    if (search.seen.has(id)) {
      t.step({
        line: 'iter-skip',
        caption: { key: 'graph.iter.skip', params: { label } },
        vars: { node: label },
        annotations: search.look({ extra: { [id]: 'active' }, rows: rows() }),
      });
      continue;
    }
    search.seen.add(id);
    search.order.push(id);
    const fresh = sortedNeighbours(t.model, id).filter((n) => !search.seen.has(n));
    t.step({
      line: 'iter-visit',
      caption: {
        key: fresh.length === 0 ? 'graph.iter.visit.none' : 'graph.iter.visit',
        params: { label },
      },
      vars: { node: label },
      annotations: search.look({ current: id, rows: [search.orderRow(id), rows()[1]!] }),
    });
    if (fresh.length === 0) continue;
    for (const n of [...fresh].reverse()) push(n);
    t.step({
      line: 'iter-push',
      caption: {
        key: fresh.length === 1 ? 'graph.iter.push.one' : 'graph.iter.push',
        params: { list: labelList(t.model, fresh), first: search.label(fresh[0]!) },
      },
      vars: {
        node: label,
        stack: labelList(
          t.model,
          stack.map((entry) => entry.id),
        ),
      },
      annotations: search.look({
        current: id,
        rows: rows(fresh),
        extra: Object.fromEntries(fresh.map((n) => [search.edge(id, n), 'active'])),
      }),
    });
  }

  const missed = search.unreached();
  t.step({
    caption:
      missed.length === 0
        ? { key: 'graph.iter.done', params: { order: labelList(t.model, search.order) } }
        : {
            key: 'graph.dfs.done.unreached',
            params: { missed: labelList(t.model, missed), label: from },
          },
    annotations: search.look({ rows: rows() }),
  });
}

/**
 * Looks for a cycle with depth-first search from each unvisited node in turn. The path row
 * holds the nodes the search is inside of; an edge back to one of them closes a cycle. In an
 * undirected graph the edge just come along doesn't count: it isn't a cycle to go back on it.
 */
export function findCycle(t: GraphTracer): string[] | undefined {
  if (emptyGraph(t)) return undefined;
  const { directed } = t.model;
  const search = new Search(t);
  const path: string[] = [];
  const rows = (fresh?: string) => [search.row(ROW_LABELS.path, path, fresh)];
  let cycle: string[] | undefined;

  const visit = (id: string, from: string | undefined): boolean => {
    search.seen.add(id);
    path.push(id);
    t.count('writes');
    const label = search.label(id);
    t.step({
      line: 'cycle-visit',
      caption: {
        key: 'graph.cycle.visit',
        params: { label, path: labelList(t.model, path) },
      },
      vars: { node: label },
      annotations: search.look({ current: id, rows: rows(id) }),
    });
    for (const n of sortedNeighbours(t.model, id)) {
      t.count('comparisons');
      const edge = search.edge(id, n);
      const next = search.label(n);
      if (!directed && n === from) {
        t.step({
          line: 'cycle-parent',
          caption: { key: 'graph.cycle.parent', params: { label: next } },
          annotations: search.look({ current: id, edge, rows: rows() }),
        });
        continue;
      }
      if (path.includes(n)) {
        cycle = [...path.slice(path.indexOf(n)), n];
        const found: Record<string, ElementState> = {};
        for (let i = 0; i < cycle.length; i++) {
          found[cycle[i]!] = 'found';
          if (i > 0) found[search.edge(cycle[i - 1]!, cycle[i]!)] = 'found';
        }
        t.step({
          line: 'cycle-found',
          caption: {
            key: 'graph.cycle.found',
            params: { label: next, cycle: cycle.map((c) => search.label(c)).join(' → ') },
          },
          annotations: search.look({ rows: rows(), extra: found }),
        });
        return true;
      }
      if (search.seen.has(n)) {
        // Only in a directed graph: a node finished earlier, not on the path.
        t.step({
          line: 'cycle-recurse',
          caption: { key: 'graph.cycle.finished', params: { label: next } },
          annotations: search.look({ current: id, edge, rows: rows() }),
        });
        continue;
      }
      search.tree.add(edge);
      t.step({
        line: 'cycle-recurse',
        caption: { key: 'graph.cycle.deeper', params: { label: next } },
        annotations: search.look({ current: id, edge, rows: rows() }),
      });
      if (visit(n, id)) return true;
    }
    path.pop();
    t.step({
      line: 'cycle-done',
      caption: { key: 'graph.cycle.back', params: { label } },
      annotations: search.look({ current: path.at(-1), rows: rows() }),
    });
    return false;
  };

  for (const id of idsByLabel(t.model)) {
    if (search.seen.has(id)) continue;
    if (search.seen.size > 0) {
      t.step({
        line: 'cycle-start',
        caption: { key: 'graph.cycle.start', params: { label: search.label(id) } },
        annotations: search.look({ current: id, rows: rows() }),
      });
    }
    if (visit(id, undefined)) return cycle!.map((c) => search.label(c));
  }
  t.step({
    line: 'cycle-none',
    caption: { key: directed ? 'graph.cycle.none.directed' : 'graph.cycle.none' },
    annotations: search.look({ rows: rows() }),
  });
  return undefined;
}

/**
 * Connected components: a depth-first search from each node not yet in one finds everything it
 * can reach, which is one component. Each node shows its component's number. Undirected only.
 */
export function components(t: GraphTracer): number | undefined {
  if (emptyGraph(t)) return undefined;
  if (t.model.directed) {
    t.fail(
      'graph.comp.directed',
      { key: 'graph.comp.directed' },
      { annotations: { container: 'error' } },
    );
    return undefined;
  }
  const search = new Search(t);
  let count = 0;

  /** Puts `id` in the current component (with a step, unless it's the start), then its reach. */
  const visit = (id: string, via?: string) => {
    search.seen.add(id);
    search.details[id] = String(count);
    t.count('writes');
    if (via) {
      t.step({
        line: 'comp-visit',
        caption: { key: 'graph.comp.visit', params: { label: search.label(id), count } },
        annotations: search.look({ current: id, edge: via }),
      });
    } else {
      t.step({
        line: 'comp-start',
        caption: { key: 'graph.comp.start', params: { label: search.label(id), count } },
        annotations: search.look({ current: id }),
      });
    }
    for (const n of sortedNeighbours(t.model, id)) {
      t.count('comparisons');
      if (search.seen.has(n)) continue;
      const edge = search.edge(id, n);
      search.tree.add(edge);
      visit(n, edge);
    }
  };

  for (const id of idsByLabel(t.model)) {
    if (search.seen.has(id)) continue;
    count += 1;
    visit(id);
  }
  t.step({
    line: 'comp-done',
    caption: { key: count === 1 ? 'graph.comp.done.one' : 'graph.comp.done', params: { count } },
    annotations: search.look({}),
  });
  return count;
}
