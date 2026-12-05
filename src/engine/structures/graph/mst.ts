/**
 * Minimum spanning trees with tracing (ALGORITHM-CATALOG G6), on undirected weighted graphs.
 *
 * Prim's algorithm grows one tree from a start vertex. Every edge from the tree to a vertex
 * outside it goes on offer in a priority queue (a row under the board, cheapest first); the
 * cheapest edge on offer joins the tree if it reaches a new vertex, and is thrown away if both its
 * ends are in the tree already. This is the "lazy" version: edges are checked when they come out.
 *
 * Kruskal's algorithm sorts every edge by weight (a row under the board) and takes them cheapest
 * first, skipping any edge whose ends are already joined. A union-find keeps track of which
 * vertices are joined: each vertex's group is shown in a table beside the board. Groups merge by
 * size, the smaller joining the larger.
 *
 * Chosen edges are `found`, skipped ones `dimmed`. Code line ids must match the `@line` markers in
 * the topic's code samples: prim-start, prim-skip, prim-take, prim-offer, prim-done, kru-sort,
 * kru-skip, kru-take, kru-done. Caption keys: the `mst.*` keys in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import { emptyGraph, nodeNamed } from './basics';
import { idsByLabel, labelList, labelOf, type GraphEdge, type GraphModel } from './model';
import type { GraphTracer } from './operations';
import type { GraphAnnotations, GraphRow } from './to-scene';

export const MST = {
  offer: 'on offer',
  sorted: 'by weight',
  columns: ['group'],
} as const;

/** "A–C": an undirected edge by its ends, in label order. */
export function edgeName(graph: GraphModel, edge: GraphEdge): string {
  return [labelOf(graph, edge.from), labelOf(graph, edge.to)].sort().join('–');
}

/** Error steps for graphs that have no minimum spanning tree to find here. */
function refused(t: GraphTracer): boolean {
  if (emptyGraph(t)) return true;
  if (t.model.directed) {
    t.fail('mst.directed', { key: 'mst.directed' }, { annotations: { container: 'error' } });
    return true;
  }
  if (!t.model.weighted) {
    t.fail('mst.unweighted', { key: 'mst.unweighted' }, { annotations: { container: 'error' } });
    return true;
  }
  return false;
}

/** What both algorithms keep: the chosen edges and the ones thrown away. */
class Picks {
  readonly chosen: GraphEdge[] = [];
  readonly skipped = new Set<string>();

  get total() {
    return this.chosen.reduce((sum, edge) => sum + edge.weight, 0);
  }

  /** Chosen edges `found`, skipped ones `dimmed`. */
  edgeStates(): Record<string, ElementState> {
    const states: Record<string, ElementState> = {};
    for (const id of this.skipped) states[id] = 'dimmed';
    for (const edge of this.chosen) states[edge.id] = 'found';
    return states;
  }
}

/* Prim ------------------------------------------------------------------------------------------ */

type Offer = { edge: GraphEdge; to: string; push: number };

/** Prim's algorithm from `from`. Returns the tree's total weight, or undefined if it can't run. */
export function prim(t: GraphTracer, from: string): number | undefined {
  if (refused(t)) return undefined;
  const start = nodeNamed(t, from);
  if (!start) return undefined;

  const picks = new Picks();
  const tree = new Set<string>([start]);
  let queue: Offer[] = [];
  let pushes = 0;
  const name = (edge: GraphEdge) => edgeName(t.model, edge);

  /** Puts `id`'s edges to vertices outside the tree on offer; returns the new entries' pushes. */
  const offerEdges = (id: string): Offer[] => {
    const fresh = t.model.edges
      .filter((edge) => edge.from === id || edge.to === id)
      .map((edge) => ({ edge, to: edge.from === id ? edge.to : edge.from }))
      .filter(({ to }) => !tree.has(to))
      .sort(
        (a, b) =>
          a.edge.weight - b.edge.weight ||
          labelOf(t.model, a.to).localeCompare(labelOf(t.model, b.to)),
      )
      .map(({ edge, to }) => ({ edge, to, push: pushes++ }));
    queue = [...queue, ...fresh].sort((a, b) => a.edge.weight - b.edge.weight || a.push - b.push);
    t.count('writes', fresh.length);
    return fresh;
  };

  const look = (extra: Readonly<Record<string, ElementState>> = {}, fresh: Offer[] = []) => {
    const highlight: Record<string, ElementState> = picks.edgeStates();
    for (const id of tree) highlight[id] = 'visited';
    Object.assign(highlight, extra);
    const isFresh = new Set(fresh.map((offer) => offer.push));
    const row: GraphRow = {
      label: MST.offer,
      cells: queue.map((offer) => ({
        id: `offer-${offer.push}`,
        value: name(offer.edge),
        detail: String(offer.edge.weight),
        ...(isFresh.has(offer.push) ? { state: 'new' as const } : {}),
      })),
    };
    return { highlight, rows: [row] } satisfies GraphAnnotations;
  };
  const list = (offers: Offer[]) =>
    offers.map((offer) => `${name(offer.edge)} (${offer.edge.weight})`).join(', ');

  const first = offerEdges(start);
  t.step({
    line: 'prim-start',
    caption: {
      key: first.length === 0 ? 'mst.prim.start.alone' : 'mst.prim.start',
      params: { label: from, list: list(first) },
    },
    vars: { node: from },
    annotations: look(
      { [start]: 'active', ...Object.fromEntries(first.map((o) => [o.edge.id, 'active'])) },
      first,
    ),
  });

  const n = t.model.nodes.length;
  while (tree.size < n && queue.length > 0) {
    const [offer] = queue;
    queue = queue.slice(1);
    const { edge, to } = offer!;
    const params = { edge: name(edge), weight: edge.weight, label: labelOf(t.model, to) };
    t.count('reads');
    t.count('comparisons');
    if (tree.has(to)) {
      picks.skipped.add(edge.id);
      t.step({
        line: 'prim-skip',
        caption: { key: 'mst.prim.skip', params },
        annotations: look({ [edge.id]: 'active' }),
      });
      continue;
    }
    tree.add(to);
    picks.chosen.push(edge);
    t.step({
      line: 'prim-take',
      caption: { key: 'mst.prim.take', params: { ...params, total: picks.total } },
      vars: { node: params.label },
      annotations: look({ [to]: 'active' }),
    });
    if (tree.size === n) break;
    const fresh = offerEdges(to);
    if (fresh.length > 0) {
      t.step({
        line: 'prim-offer',
        caption: { key: 'mst.prim.offer', params: { label: params.label, list: list(fresh) } },
        annotations: look(
          { [to]: 'active', ...Object.fromEntries(fresh.map((o) => [o.edge.id, 'active'])) },
          fresh,
        ),
      });
    }
  }

  if (tree.size < n) {
    const missed = idsByLabel(t.model).filter((id) => !tree.has(id));
    t.step({
      line: 'prim-done',
      caption: { key: 'mst.prim.pieces', params: { list: labelList(t.model, missed) } },
      annotations: look(Object.fromEntries(missed.map((id) => [id, 'error']))),
    });
    return picks.total;
  }
  t.step({
    line: 'prim-done',
    caption: { key: 'mst.done', params: { count: picks.chosen.length, total: picks.total } },
    annotations: look({ ...Object.fromEntries([...tree].map((id) => [id, 'found'])) }),
  });
  return picks.total;
}

/* Kruskal --------------------------------------------------------------------------------------- */

/** Union-find over vertex ids: union by size, find without path compression (so it's visible). */
class Groups {
  private readonly parent = new Map<string, string>();
  private readonly size = new Map<string, number>();

  constructor(ids: readonly string[]) {
    for (const id of ids) {
      this.parent.set(id, id);
      this.size.set(id, 1);
    }
  }

  find(id: string): string {
    let root = id;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    return root;
  }

  get count() {
    return new Set([...this.parent.keys()].map((id) => this.find(id))).size;
  }

  /** Joins the two groups; returns [the group that stays, the one that joins it]. */
  union(a: string, b: string, labelOf: (id: string) => string): [string, string] {
    let keep = this.find(a);
    let join = this.find(b);
    const bigger = this.size.get(join)! - this.size.get(keep)!;
    // The larger group stays; on a tie, the one with the earlier label.
    if (bigger > 0 || (bigger === 0 && labelOf(join) < labelOf(keep))) [keep, join] = [join, keep];
    this.parent.set(join, keep);
    this.size.set(keep, this.size.get(keep)! + this.size.get(join)!);
    return [keep, join];
  }
}

/** Kruskal's algorithm. Returns the total weight of the edges taken, or undefined if it can't run. */
export function kruskal(t: GraphTracer): number | undefined {
  if (refused(t)) return undefined;
  const picks = new Picks();
  const ids = idsByLabel(t.model);
  const groups = new Groups(ids);
  const label = (id: string) => labelOf(t.model, id);
  const name = (edge: GraphEdge) => edgeName(t.model, edge);
  const order = [...t.model.edges].sort(
    (a, b) => a.weight - b.weight || name(a).localeCompare(name(b)),
  );

  const look = (
    current?: GraphEdge,
    currentState: ElementState = 'active',
    changed: ReadonlySet<string> = new Set(),
    extra: Readonly<Record<string, ElementState>> = {},
  ): GraphAnnotations => {
    const highlight: Record<string, ElementState> = picks.edgeStates();
    if (current) {
      highlight[current.id] = currentState;
      highlight[current.from] = 'active';
      highlight[current.to] = 'active';
    }
    Object.assign(highlight, extra);
    return {
      highlight,
      rows: [
        {
          label: MST.sorted,
          cells: order.map((edge) => {
            const state = highlight[edge.id];
            return {
              id: `sorted-${edge.id}`,
              value: name(edge),
              detail: String(edge.weight),
              ...(state === undefined ? {} : { state }),
            };
          }),
        },
      ],
      table: {
        columns: MST.columns,
        beside: true,
        // The sorted edges are wider than the board, so they go under the group table too.
        rowsBelow: true,
        rows: ids.map((id) => ({
          label: label(id),
          cells: [
            {
              id: `group-${id}`,
              value: label(groups.find(id)),
              ...(changed.has(id)
                ? { state: 'new' as const }
                : current && (id === current.from || id === current.to)
                  ? { state: 'active' as const }
                  : {}),
            },
          ],
        })),
      },
    };
  };

  t.step({
    line: 'kru-sort',
    caption: { key: 'mst.kruskal.start', params: { count: order.length } },
    annotations: look(),
  });

  const n = ids.length;
  for (const edge of order) {
    if (picks.chosen.length === n - 1) break;
    const [a, b] = [edge.from, edge.to].sort((x, y) => label(x).localeCompare(label(y)));
    const ga = groups.find(a!);
    const gb = groups.find(b!);
    t.count('reads', 2);
    t.count('comparisons');
    const params = {
      edge: name(edge),
      weight: edge.weight,
      a: label(a!),
      b: label(b!),
      groupA: label(ga),
      groupB: label(gb),
    };
    if (ga === gb) {
      picks.skipped.add(edge.id);
      t.step({
        line: 'kru-skip',
        caption: { key: 'mst.kruskal.skip', params },
        annotations: look(edge, 'dimmed'),
      });
      continue;
    }
    const before = new Map(ids.map((id) => [id, groups.find(id)]));
    const [keep, join] = groups.union(a!, b!, label);
    picks.chosen.push(edge);
    const changed = new Set(ids.filter((id) => before.get(id) !== groups.find(id)));
    t.count('writes');
    t.step({
      line: 'kru-take',
      caption: {
        key: 'mst.kruskal.take',
        params: { ...params, keep: label(keep), join: label(join), total: picks.total },
      },
      annotations: look(edge, 'found', changed),
    });
  }

  if (picks.chosen.length < n - 1) {
    t.step({
      line: 'kru-done',
      caption: { key: 'mst.kruskal.pieces', params: { groups: groups.count, total: picks.total } },
      annotations: look(),
    });
    return picks.total;
  }
  t.step({
    line: 'kru-done',
    caption: { key: 'mst.done', params: { count: picks.chosen.length, total: picks.total } },
    annotations: look(undefined, 'active', new Set(), {
      ...Object.fromEntries(ids.map((id) => [id, 'found'])),
    }),
  });
  return picks.total;
}
