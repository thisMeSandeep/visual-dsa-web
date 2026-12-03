/**
 * Dijkstra's shortest paths with tracing (ALGORITHM-CATALOG G5). A table beside the board holds
 * each vertex's best distance so far and the vertex it came via; a priority queue under the board
 * holds (vertex, distance) entries, smallest first. Taking the smallest settles that vertex: its
 * distance is final. Each of its edges may then **relax** a neighbour: give it a cheaper distance.
 * An improved vertex is pushed again rather than moved, so older entries for it are skipped when
 * they come out (a binary heap can't move entries cheaply).
 *
 * With a negative edge, a settled vertex can turn out to have a cheaper way after all; Dijkstra
 * never revisits it, so the answer is wrong. The trace says so when it happens.
 *
 * Code line ids must match the `@line` markers in the dijkstra code samples (ARCHITECTURE §5.3):
 * dij-start, dij-pop, dij-stale, dij-found, dij-settled, dij-keep, dij-relax, path-none,
 * path-back. Caption keys: the `dij.*` keys in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import { emptyGraph, nodeNamed } from './basics';
import { edgeBetween, idsByLabel, labelList, labelOf, sortedNeighbours } from './model';
import type { GraphTracer } from './operations';
import type { GraphAnnotations, GraphRow } from './to-scene';

export const DIJKSTRA = {
  columns: ['dist', 'via'],
  queue: 'priority queue',
  infinity: '∞',
  none: '–',
} as const;

/** A weight as it reads in a sum: 4, or (−3). */
const term = (weight: number) => (weight < 0 ? `(−${-weight})` : String(weight));

type Entry = { id: string; distance: number; push: number };

/** Dijkstra's working state, and how it looks at a step. */
class Run {
  readonly distance = new Map<string, number>();
  readonly via = new Map<string, string>();
  readonly settled = new Set<string>();
  queue: Entry[] = [];
  private pushes = 0;
  /** Vertices a negative edge showed to be wrong after they were settled. */
  readonly wrong = new Set<string>();

  constructor(private readonly t: GraphTracer) {}

  label(id: string) {
    return labelOf(this.t.model, id);
  }

  edge(from: string, to: string) {
    return edgeBetween(this.t.model, from, to)!;
  }

  push(id: string, distance: number) {
    this.queue.push({ id, distance, push: this.pushes++ });
    this.queue.sort((a, b) => a.distance - b.distance || a.push - b.push);
    this.t.count('writes');
  }

  /** The edges each vertex was reached through: the shortest-path tree so far. */
  treeEdges() {
    return [...this.via].map(([id, from]) => this.edge(from, id).id);
  }

  /**
   * Settled vertices and tree edges `visited`, the current vertex and edge `active`, a vertex
   * just improved `new` (in the table too), and `extra` on top.
   */
  look({
    current,
    edge,
    fresh,
    freshEntry,
    extra = {},
  }: {
    current?: string | undefined;
    edge?: string;
    fresh?: string;
    freshEntry?: number;
    extra?: Readonly<Record<string, ElementState>>;
  }): GraphAnnotations {
    const highlight: Record<string, ElementState> = {};
    for (const id of this.settled) highlight[id] = 'visited';
    for (const id of this.treeEdges()) highlight[id] = 'visited';
    if (fresh) highlight[fresh] = 'new';
    if (current) highlight[current] = 'active';
    if (edge) highlight[edge] = 'active';
    for (const id of this.wrong) highlight[id] = 'error';
    Object.assign(highlight, extra);

    const stateOf = (id: string): ElementState => highlight[id] ?? 'default';
    const table: GraphRow[] = idsByLabel(this.t.model).map((id) => {
      const distance = this.distance.get(id);
      const from = this.via.get(id);
      const state = stateOf(id);
      return {
        label: this.label(id),
        cells: [
          {
            id: `dist-${id}`,
            value: distance === undefined ? DIJKSTRA.infinity : String(distance),
            state,
          },
          {
            id: `via-${id}`,
            value: from === undefined ? DIJKSTRA.none : this.label(from),
            state,
          },
        ],
      };
    });
    const queue: GraphRow = {
      label: DIJKSTRA.queue,
      cells: this.queue.map((entry) => ({
        id: `pq-${entry.push}`,
        value: this.label(entry.id),
        detail: String(entry.distance),
        ...(entry.push === freshEntry ? { state: 'new' as const } : {}),
      })),
    };
    return {
      highlight,
      details: Object.fromEntries([...this.distance].map(([id, d]) => [id, String(d)])),
      table: { rows: table, columns: DIJKSTRA.columns, beside: true },
      rows: [queue],
    };
  }

  get lastPush() {
    return this.pushes - 1;
  }
}

/**
 * Runs Dijkstra from `start`, with a step for each moment worth showing unless `quiet`. With a
 * `target`, it stops once the target is settled.
 */
function run(t: GraphTracer, start: string, target?: string, quiet = false): Run {
  const r = new Run(t);
  const step: GraphTracer['step'] = (input) => {
    if (!quiet) t.step(input);
  };
  r.distance.set(start, 0);
  r.push(start, 0);
  step({
    line: 'dij-start',
    caption: { key: 'dij.start', params: { label: r.label(start) } },
    vars: { node: r.label(start) },
    annotations: r.look({ current: start, freshEntry: r.lastPush }),
  });

  while (r.queue.length > 0) {
    const { id, distance } = r.queue.shift()!;
    const label = r.label(id);
    t.count('reads');
    if (r.settled.has(id)) {
      step({
        line: 'dij-stale',
        caption: {
          key: 'dij.stale',
          params: { label, distance, best: r.distance.get(id)! },
        },
        annotations: r.look({ extra: { [id]: 'active' } }),
      });
      continue;
    }
    r.settled.add(id);
    step({
      line: 'dij-pop',
      caption: {
        key: id === start ? 'dij.pop.start' : 'dij.pop',
        params: { label, distance },
      },
      vars: { node: label, dist: distance },
      annotations: r.look({ current: id }),
    });
    if (id === target) {
      step({
        line: 'dij-found',
        caption: { key: 'dij.found', params: { label, distance } },
        annotations: r.look({ current: id }),
      });
      return r;
    }

    for (const next of sortedNeighbours(t.model, id)) {
      const edge = r.edge(id, next);
      const offer = distance + edge.weight;
      const best = r.distance.get(next);
      const params = {
        from: label,
        to: r.label(next),
        distance,
        weight: term(edge.weight),
        offer,
        best: best === undefined ? DIJKSTRA.infinity : String(best),
        arrow: t.model.directed ? '→' : '–',
      };
      t.count('comparisons');
      if (r.settled.has(next)) {
        // Only a negative edge can offer a settled vertex less: too late, it's final.
        const late = best !== undefined && offer < best;
        if (late) r.wrong.add(next);
        step({
          line: 'dij-settled',
          caption: { key: late ? 'dij.settled.late' : 'dij.settled', params },
          annotations: r.look({ current: id, edge: edge.id }),
        });
        continue;
      }
      if (best !== undefined && offer >= best) {
        step({
          line: 'dij-keep',
          caption: { key: 'dij.keep', params },
          vars: { node: label, next: params.to, offer },
          annotations: r.look({ current: id, edge: edge.id }),
        });
        continue;
      }
      r.distance.set(next, offer);
      r.via.set(next, id);
      r.push(next, offer);
      step({
        line: 'dij-relax',
        caption: { key: best === undefined ? 'dij.relax.first' : 'dij.relax', params },
        vars: { node: label, next: params.to, offer },
        annotations: r.look({ current: id, edge: edge.id, fresh: next, freshEntry: r.lastPush }),
      });
    }
  }
  return r;
}

/** Dijkstra from `from` to every vertex it can reach. */
export function dijkstra(t: GraphTracer, from: string): void {
  if (emptyGraph(t)) return;
  const start = nodeNamed(t, from);
  if (!start) return;
  const r = run(t, start);
  const missed = idsByLabel(t.model).filter((id) => !r.settled.has(id));
  const wrong = [...r.wrong];
  t.step({
    caption:
      wrong.length > 0
        ? { key: 'dij.done.wrong', params: { list: labelList(t.model, wrong) } }
        : missed.length > 0
          ? { key: 'dij.done.unreached', params: { list: labelList(t.model, missed) } }
          : { key: 'dij.done', params: { label: from } },
    annotations: r.look({}),
  });
}

/** The distance table as Dijkstra starts it, and nothing more. */
export function distanceTable(t: GraphTracer, from: string): void {
  if (emptyGraph(t)) return;
  const start = nodeNamed(t, from);
  if (!start) return;
  const r = new Run(t);
  r.distance.set(start, 0);
  t.step({
    line: 'dij-start',
    caption: { key: 'dij.table', params: { label: from } },
    annotations: r.look({ current: start }),
  });
}

/**
 * The cheapest path from `from` to `to`: Dijkstra until `to` is settled (shown, unless `quiet`),
 * then back through the via column.
 */
export function cheapestPath(
  t: GraphTracer,
  from: string,
  to: string,
  quiet = false,
): string[] | undefined {
  if (emptyGraph(t)) return undefined;
  const start = nodeNamed(t, from);
  const goal = start && nodeNamed(t, to);
  if (!start || !goal) return undefined;
  const r = run(t, start, goal, quiet);
  if (!r.settled.has(goal)) {
    t.step({
      line: 'path-none',
      caption: { key: 'dij.path.none', params: { from, to } },
      annotations: r.look({ extra: { [goal]: 'error' } }),
    });
    return undefined;
  }

  const path = [goal];
  const found: Record<string, ElementState> = { [goal]: 'found' };
  if (quiet) {
    t.step({
      caption: { key: 'dij.path.read', params: { label: to, distance: r.distance.get(goal)! } },
      annotations: r.look({ extra: found }),
    });
  }
  while (r.via.has(path[0]!)) {
    const child = path[0]!;
    const up = r.via.get(child)!;
    path.unshift(up);
    found[up] = 'found';
    found[r.edge(up, child).id] = 'found';
    t.step({
      line: 'path-back',
      caption: { key: 'dij.path.back', params: { label: r.label(child), via: r.label(up) } },
      annotations: r.look({ extra: found }),
    });
  }
  const labels = path.map((id) => r.label(id));
  t.step({
    caption: {
      key: 'dij.path.done',
      params: { path: labels.join(' → '), total: r.distance.get(goal)! },
    },
    annotations: r.look({ extra: found }),
  });
  return labels;
}
