/**
 * Union-find on a graph (docs/patterns.md PT-16): read the edges one at a time, in the order they
 * were added, and join the groups of each edge's ends.
 *
 * - countGroups: start with a group for each vertex; every edge that joins two leaves one fewer.
 * - extraEdge: the first edge whose ends are in one group already closes a loop.
 *
 * Both use union by rank and path compression, as the code samples do. Under the board are the
 * edges and the parent array, and each vertex shows its group's leader. An edge that joined two
 * groups turns blue, and one inside a group fades.
 *
 * Code line ids (union-find sample): groups-start, groups-join, groups-same, groups-done,
 * extra-start, extra-join, extra-found, extra-none, find-compress. Caption keys: the `uf.*` keys
 * in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import {
  compressPath,
  createSets,
  joinSets,
  leaderOf,
  leaders,
  pathToLeader,
} from '../union-find/sets';
import { emptyGraph } from './basics';
import { edgeName } from './mst';
import { idsByLabel, labelList, labelOf } from './model';
import type { GraphTracer } from './operations';
import type { GraphAnnotations } from './to-scene';

export const GROUP_ROWS = { edges: 'edges', parent: 'parent' } as const;

type Mode = 'groups' | 'extra';

/** Reads the edges for either problem. Returns the number of groups, or the extra edge's name. */
function readEdges(t: GraphTracer, mode: Mode): number | string | undefined {
  if (emptyGraph(t)) return undefined;
  if (t.model.directed) {
    t.fail('uf.directed', { key: 'uf.directed' }, { annotations: { container: 'error' } });
    return undefined;
  }
  const graph = t.model;
  const ids = idsByLabel(graph);
  const label = (id: string) => labelOf(graph, id);
  let sets = createSets(ids);
  const done: Record<string, ElementState> = {};
  const groups = () => leaders(sets).length;
  const groupText = () => `${groups()} ${groups() === 1 ? 'group' : 'groups'}`;

  /** The board and its rows now: `states` for nodes and edges, `changed` for parent cells. */
  const look = (
    states: Readonly<Record<string, ElementState>> = {},
    changed: readonly string[] = [],
  ): GraphAnnotations => {
    const highlight = { ...done, ...states };
    return {
      highlight,
      details: Object.fromEntries(ids.map((id) => [id, label(leaderOf(sets, id))])),
      rows: [
        {
          label: GROUP_ROWS.edges,
          cells: graph.edges.map((edge) => ({
            id: `read-${edge.id}`,
            value: edgeName(graph, edge),
            ...(highlight[edge.id] ? { state: highlight[edge.id]! } : {}),
          })),
        },
        {
          label: GROUP_ROWS.parent,
          indexLabels: ids.map(label),
          cells: ids.map((id) => ({
            id: `parent-${id}`,
            value: label(sets.parent[id]!),
            ...(changed.includes(id) ? { state: 'new' as const } : {}),
          })),
        },
      ],
    };
  };

  t.step({
    line: `${mode}-start`,
    caption: {
      key: mode === 'groups' ? 'uf.groups.start' : 'uf.extra.start',
      params: { count: ids.length },
    },
    vars: { groups: groups() },
    annotations: look(),
  });

  for (const edge of graph.edges) {
    const [a, b] = [edge.from, edge.to].sort((x, y) => label(x).localeCompare(label(y))) as [
      string,
      string,
    ];
    const name = edgeName(graph, edge);
    const reading: Record<string, ElementState> = {
      [edge.id]: 'active',
      [a]: 'active',
      [b]: 'active',
    };
    for (const end of [a, b]) {
      const path = pathToLeader(sets, end);
      t.count('reads', path.length);
      const { sets: flat, moved } = compressPath(sets, end);
      if (moved.length === 0) continue;
      sets = flat;
      t.count('writes', moved.length);
      t.step({
        line: 'find-compress',
        caption: {
          key: 'uf.groups.compress',
          params: {
            edge: name,
            item: label(end),
            path: path.map(label).join(' → '),
            list: labelList(graph, moved),
            leader: label(path.at(-1)!),
          },
        },
        vars: { groups: groups() },
        annotations: look(reading, moved),
      });
    }
    const params = {
      edge: name,
      a: label(a),
      b: label(b),
      leaderA: label(leaderOf(sets, a)),
      leaderB: label(leaderOf(sets, b)),
    };
    t.count('comparisons');
    const joined = joinSets(sets, a, b, 'rank');
    if (!joined) {
      const isAnswer = mode === 'extra';
      done[edge.id] = isAnswer ? 'found' : 'dimmed';
      t.step({
        line: isAnswer ? 'extra-found' : 'groups-same',
        caption: {
          key: isAnswer ? 'uf.extra.found' : 'uf.groups.same',
          params: { ...params, groups: groupText() },
        },
        vars: { groups: groups() },
        annotations: look({ ...reading, [edge.id]: done[edge.id]! }),
      });
      if (isAnswer) return name;
      continue;
    }
    sets = joined.sets;
    done[edge.id] = 'visited';
    t.count('writes');
    t.step({
      line: `${mode}-join`,
      caption: {
        key: 'uf.groups.join',
        params: {
          ...params,
          keep: label(joined.keep),
          join: label(joined.join),
          groups: groupText(),
        },
      },
      vars: { groups: groups() },
      annotations: look(reading, [joined.join]),
    });
  }

  const tops = leaders(sets);
  t.step({
    line: mode === 'groups' ? 'groups-done' : 'extra-none',
    caption: {
      key: mode === 'groups' ? 'uf.groups.done' : 'uf.extra.none',
      params: { groups: groupText(), leaders: labelList(graph, tops) },
    },
    vars: { groups: groups() },
    annotations: look(
      mode === 'groups' ? Object.fromEntries(tops.map((id) => [id, 'found' as const])) : {},
    ),
  });
  return mode === 'groups' ? groups() : undefined;
}

/** How many groups the edges leave the vertices in. */
export const countGroups = (t: GraphTracer) => readEdges(t, 'groups') as number | undefined;

/** The first edge that joins two vertices already in one group, as "A–B", or undefined. */
export const extraEdge = (t: GraphTracer) => readEdges(t, 'extra') as string | undefined;
