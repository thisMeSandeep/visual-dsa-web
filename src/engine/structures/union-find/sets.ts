/**
 * Union-find over ids (docs/patterns.md PT-16): items in groups, each pointing at a parent, up to
 * the one at the top, its group's leader. Plain immutable data plus pure functions, with no
 * tracing, so Kruskal's algorithm (graph/mst.ts), the graph problems (graph/groups.ts) and the
 * step-by-step forest (operations.ts) all share it. Path compression and the rule for which
 * leader stays are up to the caller.
 */

export type DisjointSets = Readonly<{
  ids: readonly string[];
  /** Each item's parent. A leader is its own. */
  parent: Readonly<Record<string, string>>;
  /** For leaders: how many items the group has, and a limit on how many steps up it can take. */
  size: Readonly<Record<string, number>>;
  rank: Readonly<Record<string, number>>;
}>;

/** Which leader stays when two groups join: the first named, the larger group's, the higher rank. */
export type JoinRule = 'first' | 'size' | 'rank';

/** Every item in a group of its own. */
export const createSets = (ids: readonly string[]): DisjointSets => ({
  ids,
  parent: Object.fromEntries(ids.map((id) => [id, id])),
  size: Object.fromEntries(ids.map((id) => [id, 1])),
  rank: Object.fromEntries(ids.map((id) => [id, 0])),
});

/** The way up from an item: itself, its parent and so on, ending with the leader. */
export function pathToLeader({ parent }: DisjointSets, id: string): string[] {
  const path = [id];
  for (let up = parent[id]!; up !== path.at(-1); up = parent[up]!) path.push(up);
  return path;
}

export const leaderOf = (sets: DisjointSets, id: string) => pathToLeader(sets, id).at(-1)!;

/** The leaders, in the items' order: one for each group. */
export const leaders = ({ ids, parent }: DisjointSets) => ids.filter((id) => parent[id] === id);

export type Join = {
  sets: DisjointSets;
  /** The leader that stays, and the one that now points at it. */
  keep: string;
  join: string;
};

/**
 * Joins the groups of two items, or returns undefined when they're in one group already. On a
 * tie the first item's leader stays, unless `secondWins` says otherwise.
 */
export function joinSets(
  sets: DisjointSets,
  a: string,
  b: string,
  rule: JoinRule,
  secondWins: (first: string, second: string) => boolean = () => false,
): Join | undefined {
  const first = leaderOf(sets, a);
  const second = leaderOf(sets, b);
  if (first === second) return undefined;
  const lead = rule === 'first' ? 0 : sets[rule][second]! - sets[rule][first]!;
  const swap = lead > 0 || (lead === 0 && secondWins(first, second));
  const [keep, join] = swap ? [second, first] : [first, second];
  return {
    keep,
    join,
    sets: {
      ...sets,
      parent: { ...sets.parent, [join]: keep },
      size: { ...sets.size, [keep]: sets.size[keep]! + sets.size[join]! },
      rank: { ...sets.rank, [keep]: Math.max(sets.rank[keep]!, sets.rank[join]! + 1) },
    },
  };
}

/** Path compression: points every item on the way up from `id` straight at the leader. */
export function compressPath(
  sets: DisjointSets,
  id: string,
): { sets: DisjointSets; moved: readonly string[] } {
  const path = pathToLeader(sets, id);
  const leader = path.at(-1)!;
  const moved = path.filter((item) => item !== leader && sets.parent[item] !== leader);
  return {
    moved,
    sets: {
      ...sets,
      parent: { ...sets.parent, ...Object.fromEntries(moved.map((item) => [item, leader])) },
    },
  };
}
