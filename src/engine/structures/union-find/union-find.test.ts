import { describe, expect, it } from 'vitest';
import { config } from '@/config';

import { createRng } from '../../core/rng';
import type { Step } from '../../core/types';
import {
  compressPath,
  createForest,
  createSets,
  describeForest,
  forestToScene,
  joinSets,
  leaderOf,
  leaders,
  pathToLeader,
  tallest,
  traceForest,
  type DisjointSets,
  type ForestModel,
  type ForestOperation,
  type JoinRule,
} from './index';

const { maxItems } = config.patterns.unionFind;
const ids = [...'ABCDEFGH'];
const keys = (steps: readonly Step[]) =>
  steps.map((step) => ('key' in step.caption ? step.caption.key : ''));
const run = (model: ForestModel, operation: ForestOperation) => traceForest(model, operation);

/** Groups the slow way: give every item a number, and renumber a whole group at each join. */
function renumbered(joins: readonly (readonly [string, string])[]) {
  let group = new Map(ids.map((id, index) => [id, index]));
  for (const [a, b] of joins) {
    const [to, from] = [group.get(a)!, group.get(b)!];
    group = new Map([...group].map(([id, number]) => [id, number === from ? to : number]));
  }
  return group;
}

const samples = Array.from({ length: 100 }, (_, seed) => {
  const rng = createRng(seed + 1);
  const item = () => ids[rng.int(0, ids.length - 1)]!;
  return Array.from({ length: rng.int(1, 12) }, () => [item(), item()] as const);
});

describe('disjoint sets', () => {
  it('groups exactly what was joined, by any rule, flattened or not', () => {
    for (const rule of ['first', 'size', 'rank'] satisfies JoinRule[]) {
      for (const flatten of [false, true]) {
        for (const joins of samples) {
          let sets: DisjointSets = createSets(ids);
          for (const [a, b] of joins) {
            const together = leaderOf(sets, a) === leaderOf(sets, b);
            if (flatten) {
              for (const end of [a, b]) sets = compressPath(sets, end).sets;
            }
            const joined = joinSets(sets, a, b, rule);
            expect(joined === undefined).toBe(together);
            sets = joined?.sets ?? sets;
          }
          const group = renumbered(joins);
          for (const a of ids) {
            for (const b of ids) {
              expect(leaderOf(sets, a) === leaderOf(sets, b)).toBe(group.get(a) === group.get(b));
            }
          }
          expect(leaders(sets)).toHaveLength(new Set(group.values()).size);
          // By size or rank, no tree is taller than log₂ n.
          if (rule !== 'first') expect(tallest(sets)).toBeLessThanOrEqual(Math.log2(ids.length));
          // A rank is never less than the height of the leader's tree.
          for (const id of ids) {
            expect(sets.rank[leaderOf(sets, id)]).toBeGreaterThanOrEqual(
              pathToLeader(sets, id).length - 1,
            );
          }
        }
      }
    }
  });

  it('keeps the first leader on a tie, unless told otherwise', () => {
    const sets = createSets(['A', 'B']);
    expect(joinSets(sets, 'B', 'A', 'rank')).toMatchObject({ keep: 'B', join: 'A' });
    expect(joinSets(sets, 'B', 'A', 'size', (x, y) => y < x)).toMatchObject({ keep: 'A' });
  });

  it('points everything on the way at the leader, and nothing else', () => {
    const { sets } = createForest({ items: 'ABCDE', links: ['B-A', 'C-B', 'D-C', 'E-B'] });
    const flat = compressPath(sets, 'D');
    expect(flat.moved).toEqual(['D', 'C']);
    expect(flat.sets.parent).toEqual({ A: 'A', B: 'A', C: 'A', D: 'A', E: 'B' });
    expect(compressPath(flat.sets, 'D').moved).toEqual([]);
  });
});

describe('createForest', () => {
  it('works out sizes and ranks from the links', () => {
    const { sets, levels } = createForest({ items: 'ABCDEF', links: ['B-A', 'C-B', 'D-C', 'F-E'] });
    expect(sets.size).toMatchObject({ A: 4, E: 2 });
    expect(sets.rank).toMatchObject({ A: 3, B: 2, C: 1, D: 0, E: 1 });
    expect(levels).toBe(3);
  });

  it('refuses what can’t be drawn', () => {
    const items = 'ABCDEFGHIJ'.slice(0, maxItems + 1);
    expect(() => createForest({ items })).toThrow(RangeError);
    expect(() => createForest({ items: '' })).toThrow(RangeError);
    expect(() => createForest({ items: 'AAB' })).toThrow(/different/);
    expect(() => createForest({ items: 'AB', links: ['C-A'] })).toThrow(/must point/);
    expect(() => createForest({ items: 'ABC', links: ['B-A', 'B-C'] })).toThrow(/two parents/);
    expect(() => createForest({ items: 'ABC', links: ['B-A', 'C-B', 'A-C'] })).toThrow(/loop/);
  });
});

describe('find', () => {
  const chain = createForest({ items: 'ABCD', links: ['B-A', 'C-B', 'D-C'] });

  it('takes a step for each arrow, and changes nothing', () => {
    const { trace, model } = run(chain, { type: 'find', a: 'D' });
    expect(trace.result).toBe('A');
    expect(keys(trace.steps)).toEqual(['uf.find.up', 'uf.find.up', 'uf.find.up', 'uf.find.root']);
    expect(model).toBe(chain);
    expect(keys(run(chain, { type: 'find', a: 'A' }).trace.steps)).toEqual(['uf.find.self']);
  });

  it('can flatten the path, so the next find takes one step', () => {
    const { trace, model } = run(chain, { type: 'findCompress', a: 'D' });
    expect(keys(trace.steps).at(-1)).toBe('uf.compress');
    expect(model.sets.parent).toEqual({ A: 'A', B: 'A', C: 'A', D: 'A' });
    const again = run(model, { type: 'findCompress', a: 'D' });
    expect(keys(again.trace.steps)).toEqual(['uf.find.up', 'uf.find.root', 'uf.compress.none']);
    expect(again.model).toBe(model);
  });

  it('refuses an item that isn’t there', () => {
    const { trace, model } = run(chain, { type: 'find', a: 'Z' });
    expect(trace.error?.code).toBe('union-find.missing');
    expect(trace.steps.at(-1)!.a11y).toContain('Error.');
    expect(model).toBe(chain);
  });
});

describe('union', () => {
  const join = (type: 'union' | 'unionByRank') =>
    ['B', 'C', 'D'].reduce(
      (model, a) => run(model, { type, a, b: 'A' }).model,
      createForest({ items: 'ABCD' }),
    );

  it('makes a chain by the simple rule, and a flat tree by rank', () => {
    expect(tallest(join('union').sets)).toBe(3);
    expect(tallest(join('unionByRank').sets)).toBe(1);
  });

  it('joins the leaders, not the items', () => {
    const two = createForest({ items: 'ABCD', links: ['B-A', 'D-C'] });
    const { trace, model } = run(two, { type: 'union', a: 'B', b: 'D' });
    expect(trace.result).toBe(true);
    expect(model.sets.parent).toEqual({ A: 'A', B: 'A', C: 'A', D: 'C' });
  });

  it('changes nothing inside one group', () => {
    const one = createForest({ items: 'ABC', links: ['B-A', 'C-A'] });
    const { trace, model } = run(one, { type: 'union', a: 'B', b: 'C' });
    expect(trace.result).toBe(false);
    expect(model).toBe(one);
    expect(keys(run(one, { type: 'union', a: 'B', b: 'B' }).trace.steps).at(-1)).toBe(
      'uf.union.self',
    );
  });

  it('shows the ranks from the first union by rank on', () => {
    const start = createForest({ items: 'AB' });
    expect(forestToScene(start).meta?.rows).toBe('parent');
    const { model } = run(start, { type: 'unionByRank', a: 'A', b: 'B' });
    expect(forestToScene(model).meta?.rows).toBe('parent|rank');
  });
});

describe('the forest’s scene', () => {
  it('draws an arrow from each item up to its parent, and none from a leader', () => {
    const scene = forestToScene(createForest({ items: 'ABC', links: ['B-A'] }));
    const arrows = scene.elements.filter(({ kind }) => kind === 'edge');
    expect(arrows).toEqual([
      expect.objectContaining({ id: 'up-B', from: 'item-B', to: 'item-A', directed: true }),
    ]);
    expect(scene.meta).toMatchObject({ size: 3, groups: 2, tallest: 1, indexLabels: 'A|B|C' });
  });

  it('is described in words', () => {
    const forest = createForest({ items: 'ABCD', links: ['B-A', 'C-B'], ranks: true });
    expect(describeForest(forestToScene(forest, { items: { B: 'active' } }))).toBe(
      '4 items in 2 groups. A leads B, C. D is alone. Parents: B → A, C → B. Ranks: A 2, B 1, C 0, D 0. Current: B.',
    );
    expect(describeForest(forestToScene(createForest({ items: 'A' })))).toBe(
      '1 item in 1 group. A is alone.',
    );
  });
});
