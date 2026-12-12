import { describe, it, expect } from 'vitest';

import type { Scene, SceneElement, Trace } from '../../core/types';
import { traceTreeDfs, type TreeDfsOperation } from './dfs-patterns';
import { createBinaryTree, levelOrderIds, nodeById, parentOf, type TreeModel } from './model';
import { ROWS } from './to-scene';

type Cell = Extract<SceneElement, { kind: 'cell' }>;
type Marker = Extract<SceneElement, { kind: 'marker' }>;

//        8
//      /   \
//     3     5
//    / \     \
//   6   1     9
const LEVELS = ['8', '3', '5', '6', '1', null, '9'];
// The longest path, E–C–B–D–F, bends at B and never touches the root A.
const BENT = ['A', 'B', null, 'C', 'D', 'E', null, null, 'F'];
//          5
//        /   \
//       2     8
//      / \     \
//     4   7     1
//        / \
//       6   3
const FAMILY = ['5', '2', '8', '4', '7', null, '1', null, null, '6', '3'];

const run = (values: readonly (string | null)[], operation: TreeDfsOperation) =>
  traceTreeDfs(createBinaryTree(values), operation);
const last = (trace: Trace) => trace.steps.at(-1)!;
const lines = (trace: Trace) => trace.steps.flatMap((step) => step.codeLine ?? []);
const key = (step: Trace['steps'][number]) => ('key' in step.caption ? step.caption.key : '');

const nodes = (scene: Scene) =>
  scene.elements.filter((e): e is Cell => e.kind === 'cell' && e.slot.type === 'tree-node');
/** What each call has returned so far, by its node's value. */
const returned = (scene: Scene) =>
  Object.fromEntries(
    scene.elements
      .filter((e): e is Marker => e.kind === 'marker')
      .map((marker) => [
        nodes(scene).find((node) => node.id === marker.target)!.value,
        marker.text,
      ]),
  );
const given = (scene: Scene) =>
  Object.fromEntries(
    nodes(scene).flatMap((node) => (node.detail === undefined ? [] : [[node.value, node.detail]])),
  );
const calls = (scene: Scene) =>
  scene.elements
    .filter(
      (e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === ROWS.calls,
    )
    .map((cell) => cell.value);
const inState = (scene: Scene, state: string) =>
  nodes(scene)
    .filter((node) => node.state === state)
    .map((node) => node.value);

/** Every root-to-leaf total, the slow way. */
function pathTotals(tree: TreeModel, id = tree.root): number[] {
  const node = nodeById(tree, id);
  if (!node) return [];
  const below = [...pathTotals(tree, node.left), ...pathTotals(tree, node.right)];
  return (below.length > 0 ? below : [0]).map((sum) => sum + Number(node.value));
}
/** A node and everything above it, deepest first. */
function lineage(tree: TreeModel, id: string): string[] {
  const link = parentOf(tree, id);
  return [id, ...(link ? lineage(tree, link.parent.id) : [])];
}

describe('path sum', () => {
  it('passes what the path still needs down, and shows it in each node', () => {
    const { trace } = run(LEVELS, { type: 'pathSum', target: 12 });
    expect(trace.result).toBe('true');
    expect(given(last(trace).scene)).toEqual({ 8: '12', 3: '4', 6: '1', 1: '1' });
    expect(inState(last(trace).scene, 'found')).toEqual(['8', '3', '1']);
  });

  it('stops as soon as one side says true', () => {
    const { trace } = run(LEVELS, { type: 'pathSum', target: 12 });
    expect(trace.steps.map(key)).toContain('tdfs.path.up.skip');
    expect(returned(last(trace).scene)).toEqual({ 6: 'false', 1: 'true', 3: 'true', 8: 'true' });
  });

  it('only matches at a leaf: a node with one child isn’t one', () => {
    expect(run(LEVELS, { type: 'pathSum', target: 13 }).trace.result).toBe('false');
    expect(run(['5', '4'], { type: 'pathSum', target: 5 }).trace.result).toBe('false');
    expect(run(['5'], { type: 'pathSum', target: 5 }).trace.result).toBe('true');
  });

  it('says false on an empty tree, even for a target of 0', () => {
    const { trace } = run([], { type: 'pathSum', target: 0 });
    expect(trace.result).toBe('false');
    expect(lines(trace)).toEqual(['ps-null']);
  });

  it('agrees with adding up every path, for every target', () => {
    const tree = createBinaryTree(FAMILY);
    const totals = new Set(pathTotals(tree));
    for (let target = 0; target <= 30; target++) {
      const { trace } = traceTreeDfs(tree, { type: 'pathSum', target });
      expect(trace.result, String(target)).toBe(String(totals.has(target)));
    }
  });

  it('writes a need below zero with a minus sign, and isn’t mistaken for an AVL balance', () => {
    const { trace } = run(['8', '3'], { type: 'pathSum', target: 6 });
    expect(given(last(trace).scene)).toEqual({ 8: '6', 3: '−2' });
    expect(last(trace).a11y).not.toContain('Out of balance');
    expect(last(trace).a11y).toContain('Still needs: 8 (6), 3 (−2).');
  });
});

describe('height', () => {
  it('returns each height once its call finishes: 1 for a leaf, 0 for nothing', () => {
    const { trace } = run(BENT, { type: 'height' });
    expect(trace.result).toBe('4');
    expect(returned(trace.steps[0]!.scene)).toEqual({});
    expect(returned(last(trace).scene)).toEqual({ A: '4', B: '3', C: '2', D: '2', E: '1', F: '1' });
    expect(run([], { type: 'height' }).trace.result).toBe('0');
  });

  it('marks a value as new only on the step it’s returned', () => {
    const { trace } = run(LEVELS, { type: 'height' });
    for (const step of trace.steps) {
      const fresh = step.scene.elements.filter((e) => e.kind === 'marker' && e.state === 'new');
      expect(fresh).toHaveLength(step.codeLine === 'h-up' ? 1 : 0);
    }
  });

  it('keeps the calls still waiting on a stack as deep as the branch', () => {
    const { trace } = run(BENT, { type: 'height' });
    const deepest = trace.steps.find((step) => calls(step.scene).length === 4)!;
    expect(calls(deepest.scene)).toEqual(['A', 'B', 'C', 'E']);
    expect(Math.max(...trace.steps.map((step) => calls(step.scene).length))).toBe(4);
    expect(calls(last(trace).scene)).toEqual([]);
  });

  it('describes the tree in levels, like the answer', () => {
    expect(last(run(LEVELS, { type: 'height' }).trace).a11y).toContain('3 levels tall');
  });
});

describe('diameter', () => {
  it('finds a longest path that bends below the root', () => {
    const { trace } = run(BENT, { type: 'diameter' });
    expect(trace.result).toBe('4');
    expect(inState(last(trace).scene, 'found').sort()).toEqual(['B', 'C', 'D', 'E', 'F']);
    // A's own best, 3 + 0, doesn't beat it.
    const atRoot = trace.steps.filter((step) => step.codeLine === 'd-best').at(-1)!;
    expect(key(atRoot)).toBe('tdfs.diameter.not-better');
    expect(atRoot.scene.meta?.best).toBe(4);
  });

  it('records the best but returns the height', () => {
    const { trace } = run(BENT, { type: 'diameter' });
    expect(returned(last(trace).scene)).toEqual(
      returned(last(run(BENT, { type: 'height' }).trace).scene),
    );
  });

  it.each([
    [['1'], '0'],
    [['1', '2'], '1'],
    [['1', '2', null, '3', null, '4'], '3'],
    [['1', '2', '3', '4', '5', '6', '7'], '4'],
    [[], '0'],
  ])('measures %j as %s', (values, expected) => {
    expect(run(values, { type: 'diameter' }).trace.result).toBe(expected);
  });
});

describe('lowest common ancestor', () => {
  it('is the node that hears back from both sides', () => {
    const { trace } = run(FAMILY, { type: 'lca', p: '4', q: '3' });
    expect(trace.result).toBe('2');
    expect(returned(last(trace).scene)).toEqual({
      4: '4',
      6: 'null',
      3: '3',
      7: '3',
      2: '2',
      1: 'null',
      8: 'null',
      5: '2',
    });
    expect(lines(trace).filter((line) => line === 'l-both')).toHaveLength(1);
  });

  it('stops at p when q is below it, and never visits q', () => {
    const { trace } = run(FAMILY, { type: 'lca', p: '7', q: '6' });
    expect(trace.result).toBe('7');
    expect(returned(last(trace).scene)).not.toHaveProperty('6');
    expect(key(last(trace))).toBe('tdfs.lca.done.itself');
  });

  it('agrees with comparing both lines of ancestors, for every pair', () => {
    const tree = createBinaryTree(FAMILY);
    const ids = levelOrderIds(tree);
    for (const p of ids) {
      for (const q of ids) {
        const above = new Set(lineage(tree, q));
        const expected = lineage(tree, p).find((id) => above.has(id))!;
        const [pValue, qValue] = [nodeById(tree, p)!.value, nodeById(tree, q)!.value];
        const { trace } = traceTreeDfs(tree, { type: 'lca', p: pValue, q: qValue });
        expect(trace.result, `${pValue}, ${qValue}`).toBe(nodeById(tree, expected)!.value);
      }
    }
  });

  it('ends with an error step naming the value that isn’t there', () => {
    const { trace } = run(FAMILY, { type: 'lca', p: '4', q: '99' });
    expect(trace.error?.code).toBe('tree.not-found');
    expect(last(trace).caption).toMatchObject({ params: { value: '99' } });
    expect(run([], { type: 'lca', p: '4', q: '99' }).trace.error).toBeUndefined();
  });
});

describe('every pattern', () => {
  it('visits each node at most once and leaves the tree alone', () => {
    const tree = createBinaryTree(FAMILY);
    for (const operation of [
      { type: 'pathSum', target: 99 },
      { type: 'height' },
      { type: 'diameter' },
      { type: 'lca', p: '6', q: '1' },
    ] satisfies TreeDfsOperation[]) {
      const { trace, model } = traceTreeDfs(tree, operation);
      expect(model).toBe(tree);
      expect(last(trace).counters.reads).toBe(tree.nodes.length);
    }
  });
});
