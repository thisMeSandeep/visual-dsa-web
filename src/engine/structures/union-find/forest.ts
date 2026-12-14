/**
 * Union-find drawn as trees (docs/patterns.md PT-16), for the `tree` renderer: each item under its
 * parent, with an arrow up to it, so a group is a tree with its leader on top. The parent array is
 * a row underneath, with each item's letter under its cell, and the ranks under that once they
 * matter. Room is kept for the items side by side and for the tallest tree so far, so the drawing
 * doesn't resize as groups join.
 */
import { config } from '@/config';

import type { ElementState, Scene, SceneElement } from '../../core/types';
import { createSets, leaderOf, leaders, pathToLeader, type DisjointSets } from './sets';

export type ForestModel = Readonly<{
  sets: DisjointSets;
  /** Draws the ranks, from the first union by rank on. */
  ranks: boolean;
  /** Keeps room for the ranks before they're drawn, so the first union by rank moves nothing. */
  rankRoom: boolean;
  /** Levels under the leaders to keep room for. It only grows. */
  levels: number;
}>;

/** Per-step highlights. */
export type ForestAnnotations = {
  /** States for items, and for the arrows up from items. */
  items?: Readonly<Record<string, ElementState>>;
  arrows?: Readonly<Record<string, ElementState>>;
  /** States for cells in the parent and rank rows, by item. */
  parents?: Readonly<Record<string, ElementState>>;
  rank?: Readonly<Record<string, ElementState>>;
  container?: ElementState;
};

export const PARENT_ROW = 'parent';
export const RANK_ROW = 'rank';

const { maxItems, levelRoom } = config.patterns.unionFind;

/** Steps from the item furthest down to its leader. */
export const tallest = (sets: DisjointSets) =>
  Math.max(0, ...sets.ids.map((id) => pathToLeader(sets, id).length - 1));

export type ForestSpec = {
  /** One letter an item: "ABCDEF". */
  items: string;
  /** Groups to start with, as "B-A" for B pointing at A. */
  links?: readonly string[];
  ranks?: boolean;
  /** Keeps room for the ranks until a union by rank draws them. */
  rankRoom?: boolean;
  /** Keeps room for a tree this deep from the start. */
  levels?: number;
};

/** Items, each alone or in the groups given. Throws RangeError for a spec that can't be drawn. */
export function createForest({
  items,
  links = [],
  ranks = false,
  rankRoom = false,
  levels = levelRoom,
}: ForestSpec): ForestModel {
  const ids = [...items];
  if (ids.length === 0 || ids.length > maxItems) {
    throw new RangeError(`Use 1 to ${maxItems} items, got ${ids.length}`);
  }
  if (new Set(ids).size !== ids.length) throw new RangeError('Each item has to be different');
  const parent = new Map(ids.map((id) => [id, id]));
  for (const link of links) {
    const [child = '', up = ''] = link.split('-');
    if (!parent.has(child) || !parent.has(up) || child === up) {
      throw new RangeError(`Link "${link}" must point one item at another, as "B-A"`);
    }
    if (parent.get(child) !== child) throw new RangeError(`${child} has two parents`);
    // Walking up from the new parent must not lead back to the child.
    for (let at = up; parent.get(at) !== at; at = parent.get(at)!) {
      if (parent.get(at) === child) throw new RangeError(`Link "${link}" makes a loop`);
    }
    parent.set(child, up);
  }
  const linked: DisjointSets = { ...createSets(ids), parent: Object.fromEntries(parent) };
  const members = (leader: string) => ids.filter((id) => leaderOf(linked, id) === leader);
  /** How far down the tree under an item goes, which is its rank when nothing was compressed. */
  const height = (top: string) =>
    Math.max(...ids.map((id) => pathToLeader(linked, id).indexOf(top)));
  const sets: DisjointSets = {
    ...linked,
    size: Object.fromEntries(ids.map((id) => [id, members(id).length || 1])),
    rank: Object.fromEntries(ids.map((id) => [id, height(id)])),
  };
  return { sets, ranks, rankRoom, levels: Math.max(levels, tallest(sets)) };
}

export const itemId = (item: string) => `item-${item}`;

/** Forest → scene: nodes in `tree-node` slots, arrows from child to parent, and the rows. */
export function forestToScene(
  { sets, ranks, rankRoom, levels }: ForestModel,
  { items = {}, arrows = {}, parents = {}, rank = {}, container }: ForestAnnotations = {},
): Scene {
  const { ids, parent } = sets;
  const row = (
    name: string,
    valueOf: (id: string) => string,
    states: Readonly<Record<string, ElementState>>,
  ) =>
    ids.map((id, index): SceneElement => ({
      kind: 'cell',
      id: `${name}-${id}`,
      value: valueOf(id),
      state: states[id] ?? 'default',
      slot: { type: 'row', row: name, index },
    }));
  return {
    renderer: 'tree',
    elements: [
      ...ids.map((id, index): SceneElement => ({
        kind: 'cell',
        id: itemId(id),
        value: id,
        state: items[id] ?? 'default',
        slot: {
          type: 'tree-node',
          index,
          ...(parent[id] === id ? {} : { parent: itemId(parent[id]!) }),
        },
      })),
      ...ids.flatMap((id): SceneElement[] =>
        parent[id] === id
          ? []
          : [
              {
                kind: 'edge',
                id: `up-${id}`,
                from: itemId(id),
                to: itemId(parent[id]!),
                directed: true,
                state: arrows[id] ?? 'default',
              },
            ],
      ),
      ...row(PARENT_ROW, (id) => parent[id]!, parents),
      ...(ranks ? row(RANK_ROW, (id) => String(sets.rank[id]), rank) : []),
    ],
    meta: {
      kind: 'sets',
      rows: ranks ? `${PARENT_ROW}|${RANK_ROW}` : PARENT_ROW,
      indexed: PARENT_ROW,
      indexLabels: ids.join('|'),
      rowRoom: ids.length,
      ...(rankRoom && !ranks ? { spareRows: 1 } : {}),
      rootRoom: ids.length,
      levelRoom: levels,
      container: container ?? 'default',
      // For the sandbox's stat strip.
      size: ids.length,
      groups: leaders(sets).length,
      tallest: tallest(sets),
    },
  };
}

/**
 * Screen-reader summary of a forest (F-1105), e.g. "6 items in 3 groups. A leads B, C. D leads E.
 * F is alone. Parents: B → A, C → B, E → D. Current: B."
 */
export function describeForest(scene: Scene): string {
  const cells = scene.elements.flatMap((element) => (element.kind === 'cell' ? [element] : []));
  const nodes = cells.filter(({ slot }) => slot.type === 'tree-node');
  const inRow = (name: string) =>
    cells.filter(({ slot }) => slot.type === 'row' && slot.row === name);
  const parentOf = new Map(
    nodes.map(({ value }, index) => [value, inRow(PARENT_ROW)[index]!.value] as const),
  );
  const top = (item: string): string => {
    const up = parentOf.get(item)!;
    return up === item ? item : top(up);
  };
  const names = nodes.map(({ value }) => value);
  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const groups = names
    .filter((item) => top(item) === item)
    .map((leader) => {
      const others = names.filter((item) => item !== leader && top(item) === leader);
      return others.length === 0 ? `${leader} is alone.` : `${leader} leads ${others.join(', ')}.`;
    });
  const arrows = names.flatMap((item) =>
    parentOf.get(item) === item ? [] : [`${item} → ${parentOf.get(item)}`],
  );
  const ranks = inRow(RANK_ROW).map(({ value }, index) => `${names[index]} ${value}`);
  const current = nodes.filter(({ state }) => state === 'active').map(({ value }) => value);
  return [
    `${count(names.length, 'item')} in ${count(groups.length, 'group')}.`,
    ...groups,
    ...(arrows.length > 0 ? [`Parents: ${arrows.join(', ')}.`] : []),
    ...(ranks.length > 0 ? [`Ranks: ${ranks.join(', ')}.`] : []),
    ...(current.length > 0 ? [`Current: ${current.join(', ')}.`] : []),
    ...(scene.meta?.container === 'error' ? ['Error.'] : []),
  ].join(' ');
}
