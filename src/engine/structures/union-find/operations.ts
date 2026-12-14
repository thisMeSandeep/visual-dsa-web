/**
 * Union-find one step at a time (docs/patterns.md PT-16): `find` walks up to the leader, and can
 * then flatten the path it took; `union` joins two groups, either putting the second item's leader
 * under the first's, or going by rank.
 *
 * Code line ids (union-find sample): find-walk, find-root, find-compress, union-leaders,
 * union-same, union-join, rank-leaders, rank-same, rank-join, rank-grow. Caption keys: the `uf.*`
 * keys in content/captions.ts.
 */
import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Trace } from '../../core/types';
import {
  describeForest,
  forestToScene,
  tallest,
  type ForestAnnotations,
  type ForestModel,
} from './forest';
import { compressPath, joinSets, leaders, pathToLeader } from './sets';

type ForestTracer = Tracer<ForestModel, ForestAnnotations>;

const all = (ids: readonly string[], state: ElementState) =>
  Object.fromEntries(ids.map((id) => [id, state]));
const steps = (n: number) => `${n} ${n === 1 ? 'step' : 'steps'}`;

/** False, with an error step, when an item isn't one of the forest's. */
function hasItem(t: ForestTracer, item: string): boolean {
  const { ids } = t.model.sets;
  if (ids.includes(item)) return true;
  t.fail(
    'union-find.missing',
    { key: 'uf.missing', params: { item, items: ids.join(', ') } },
    { annotations: { container: 'error' } },
  );
  return false;
}

/** Walks up from an item to its leader, a step for each arrow. */
function find(t: ForestTracer, item: string, compress: boolean): string | undefined {
  if (!hasItem(t, item)) return undefined;
  const path = pathToLeader(t.model.sets, item);
  const leader = path.at(-1)!;
  const below = path.slice(0, -1);
  below.forEach((at, k) => {
    t.count('reads');
    t.step({
      line: 'find-walk',
      caption: { key: 'uf.find.up', params: { item: at, parent: path[k + 1]! } },
      vars: { x: at, 'parent[x]': path[k + 1]! },
      annotations: {
        items: { ...all(path.slice(0, k), 'visited'), [at]: 'active' },
        arrows: all(path.slice(0, k + 1), 'active'),
        parents: { [at]: 'active' },
      },
    });
  });
  t.count('reads');
  t.step({
    line: 'find-root',
    caption:
      below.length === 0
        ? { key: 'uf.find.self', params: { item } }
        : { key: 'uf.find.root', params: { item, leader, steps: steps(below.length) } },
    vars: { x: leader, 'parent[x]': leader },
    annotations: {
      items: { ...all(below, 'visited'), [leader]: 'found' },
      arrows: all(below, 'active'),
      parents: { [leader]: 'active' },
    },
  });
  if (!compress) return leader;

  const { sets, moved } = compressPath(t.model.sets, item);
  if (moved.length === 0) {
    t.step({
      line: 'find-compress',
      caption: { key: 'uf.compress.none', params: { item } },
      annotations: { items: { [leader]: 'found' } },
    });
    return leader;
  }
  t.update((model) => ({ ...model, sets }));
  t.count('writes', moved.length);
  t.step({
    line: 'find-compress',
    caption: {
      key: 'uf.compress',
      params: { list: moved.join(', '), leader, item },
    },
    vars: { x: item, 'parent[x]': leader },
    annotations: {
      items: { ...all(moved, 'new'), [leader]: 'found' },
      arrows: all(moved, 'new'),
      parents: all(moved, 'new'),
    },
  });
  return leader;
}

/** Joins two items' groups. Returns whether there were two groups to join. */
function union(t: ForestTracer, a: string, b: string, byRank: boolean): boolean | undefined {
  if (!hasItem(t, a) || !hasItem(t, b)) return undefined;
  if (byRank) t.update((model) => ({ ...model, ranks: true }));
  const prefix = byRank ? 'rank' : 'union';
  const { sets } = t.model;
  const pathA = pathToLeader(sets, a);
  const pathB = pathToLeader(sets, b);
  const leaderA = pathA.at(-1)!;
  const leaderB = pathB.at(-1)!;
  const below = [...pathA.slice(0, -1), ...pathB.slice(0, -1)];
  const ends = [leaderA, leaderB];
  const looking: ForestAnnotations = {
    items: { ...all(below, 'visited'), ...all(ends, 'active') },
    arrows: all(below, 'active'),
    ...(byRank ? { rank: all(ends, 'active') } : { parents: all(ends, 'active') }),
  };
  t.count('reads', pathA.length + pathB.length);
  t.step({
    line: `${prefix}-leaders`,
    caption: {
      key: byRank ? 'uf.rank.leaders' : 'uf.union.leaders',
      params: {
        a,
        b,
        leaderA,
        leaderB,
        rankA: sets.rank[leaderA]!,
        rankB: sets.rank[leaderB]!,
      },
    },
    vars: { a: leaderA, b: leaderB },
    annotations: looking,
  });
  t.count('comparisons');
  const joined = joinSets(sets, a, b, byRank ? 'rank' : 'first');
  if (!joined) {
    t.step({
      line: `${prefix}-same`,
      caption:
        a === b
          ? { key: 'uf.union.self', params: { a } }
          : { key: 'uf.union.same', params: { a, b, leader: leaderA } },
      vars: { a: leaderA, b: leaderB },
      annotations: { items: { ...all(below, 'visited'), [leaderA]: 'found' } },
    });
    return false;
  }
  const { keep, join } = joined;
  const grew = joined.sets.rank[keep]! > sets.rank[keep]!;
  t.update((model) => ({
    ...model,
    sets: joined.sets,
    levels: Math.max(model.levels, tallest(joined.sets)),
  }));
  t.count('writes', byRank && grew ? 2 : 1);
  const left = leaders(joined.sets).length;
  t.step({
    line: byRank ? (grew ? 'rank-grow' : 'rank-join') : 'union-join',
    caption: {
      key: byRank ? (grew ? 'uf.rank.tie' : 'uf.rank.higher') : 'uf.union.join',
      params: {
        keep,
        join,
        rank: joined.sets.rank[keep]!,
        groups: `${left} ${left === 1 ? 'group' : 'groups'}`,
      },
    },
    vars: { a: keep, b: join },
    annotations: {
      items: { [keep]: 'found', [join]: 'new' },
      arrows: { [join]: 'new' },
      parents: { [join]: 'new' },
      ...(byRank && grew ? { rank: { [keep]: 'new' } } : {}),
    },
  });
  return true;
}

export type ForestOperation =
  | { type: 'find' | 'findCompress'; a: string }
  | { type: 'union' | 'unionByRank'; a: string; b: string };

/** Runs an operation: the trace to play, and the groups it leaves. */
export function traceForest(
  model: ForestModel,
  operation: ForestOperation,
): { trace: Trace<string | boolean | undefined>; model: ForestModel } {
  return runTrace(
    {
      operation: `union-find.${operation.type}`,
      model,
      toScene: forestToScene,
      describe: describeForest,
    },
    (t): string | boolean | undefined => {
      switch (operation.type) {
        case 'find':
        case 'findCompress':
          return find(t, operation.a, operation.type === 'findCompress');
        case 'union':
        case 'unionByRank':
          return union(t, operation.a, operation.b, operation.type === 'unionByRank');
      }
    },
  );
}
