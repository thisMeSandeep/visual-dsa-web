import { describe, it, expect } from 'vitest';
import { config } from '@/config';

import type { Scene, SceneElement, Step } from '../../core/types';
import {
  createBinaryTree,
  createBst,
  height,
  inorderIds,
  levelOrderIds,
  nodeById,
  traceTree,
  type TreeModel,
  type TreeOperation,
} from './index';
import { GHOST_ID, ROWS } from './to-scene';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

//        8
//      /   \
//     3     10
//    / \      \
//   1   6      14
const BST_VALUES = ['8', '3', '10', '1', '6', '14'];
const LEVELS = ['8', '3', '10', '1', '6', null, '14'];

const values = (tree: TreeModel, ids: string[]) => ids.map((id) => nodeById(tree, id)!.value);
const inorder = (tree: TreeModel) => values(tree, inorderIds(tree));

/** The values in a row of a step's scene, left to right. */
function row(scene: Scene, label: string): string[] {
  return scene.elements
    .filter((e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === label)
    .sort((a, b) =>
      a.slot.type === 'row' && b.slot.type === 'row' ? a.slot.index - b.slot.index : 0,
    )
    .map((cell) => cell.value);
}

const run = (tree: TreeModel, operation: TreeOperation) => traceTree(tree, operation);
const last = (steps: readonly Step[]) => steps.at(-1)!;
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine ?? '-');

describe('building trees', () => {
  it('reads a plain tree from level order, null for a missing child', () => {
    const tree = createBinaryTree(LEVELS);
    expect(values(tree, levelOrderIds(tree))).toEqual(['8', '3', '10', '1', '6', '14']);
    expect(nodeById(tree, nodeById(tree, tree.root)!.right)!.left).toBeNull();
    expect(height(tree)).toBe(2);
    expect(createBinaryTree([]).root).toBeNull();
    expect(createBinaryTree([null]).root).toBeNull();
  });

  it('builds a binary search tree by inserting in order', () => {
    const tree = createBst(BST_VALUES);
    expect(inorder(tree)).toEqual(['1', '3', '6', '8', '10', '14']);
    expect(values(tree, levelOrderIds(tree))).toEqual(['8', '3', '10', '1', '6', '14']);
    // Sorted input makes a line.
    expect(height(createBst(['1', '2', '3', '4']))).toBe(3);
  });

  it('refuses repeats, non-numbers and too many nodes', () => {
    expect(() => createBst(['5', '5'])).toThrow(RangeError);
    expect(() => createBst(['5', 'x'])).toThrow(RangeError);
    const many = Array.from({ length: config.engine.maxItems + 1 }, (_, i) => String(i));
    expect(() => createBst(many)).toThrow(RangeError);
    expect(() => createBinaryTree(many)).toThrow(RangeError);
  });
});

describe('traversals', () => {
  const tree = createBinaryTree(LEVELS);

  it.each([
    ['preorder', ['8', '3', '1', '6', '10', '14']],
    ['inorder', ['1', '3', '6', '8', '10', '14']],
    ['postorder', ['1', '6', '3', '14', '10', '8']],
    ['levelOrder', ['8', '3', '10', '1', '6', '14']],
    ['inorderIterative', ['1', '3', '6', '8', '10', '14']],
  ] as const)('%s fills the visit order row', (type, expected) => {
    const { trace, model } = run(tree, { type });
    expect(row(last(trace.steps).scene, ROWS.visited)).toEqual(expected);
    // The row is there, empty, from the first step, so the drawing doesn't resize.
    expect(String(trace.steps[0]!.scene.meta?.rows)).toContain(ROWS.visited);
    expect(model).toBe(tree);
  });

  it('visits each node once, one step each, with cur on it', () => {
    const { trace } = run(tree, { type: 'preorder' });
    const visits = trace.steps.filter((step) => step.codeLine === 'pre-visit');
    expect(visits).toHaveLength(6);
    const pointer = visits[2]!.scene.elements.find((e) => e.kind === 'pointer');
    expect(pointer).toMatchObject({ label: 'cur' });
    // Coming back to 8 to go right is its own step.
    expect(lines(trace.steps)).toContain('pre-right');
  });

  it('says "left first" before an in-order visit that has to wait', () => {
    const { trace } = run(tree, { type: 'inorder' });
    expect(lines(trace.steps).slice(0, 3)).toEqual(['in-left', 'in-left', 'in-visit']);
  });

  it('drains a queue in level order, children joining at the back', () => {
    const { trace } = run(tree, { type: 'levelOrder' });
    const afterRoot = trace.steps.find((step) => step.codeLine === 'level-enqueue')!;
    expect(row(afterRoot.scene, ROWS.queue)).toEqual(['3', '10']);
    expect(row(last(trace.steps).scene, ROWS.queue)).toEqual([]);
  });

  it('pushes down the left side, then pops to visit, in the iterative in-order', () => {
    const { trace } = run(tree, { type: 'inorderIterative' });
    const firstPop = trace.steps.find((step) => step.codeLine === 'iter-pop')!;
    expect(row(firstPop.scene, ROWS.stack)).toEqual(['8', '3']);
    expect(lines(trace.steps).slice(0, 3)).toEqual(['iter-push', 'iter-push', 'iter-push']);
  });

  it('says so on an empty tree', () => {
    const { trace } = run(createBinaryTree(), { type: 'postorder' });
    expect(trace.steps).toHaveLength(1);
    expect(trace.steps[0]!.caption).toEqual({ key: 'tree.traverse.empty' });
  });

  it('shows the root, its children, the leaves and the height', () => {
    const { trace } = run(tree, { type: 'parts' });
    expect(trace.steps.map((step) => ('key' in step.caption ? step.caption.key : ''))).toEqual([
      'tree.parts.root',
      'tree.parts.children',
      'tree.parts.leaves',
      'tree.parts.height',
    ]);
    expect(trace.steps[2]!.caption).toMatchObject({ params: { leaves: '1, 6, 14' } });
    expect(trace.steps[3]!.caption).toMatchObject({ params: { height: 2 } });
  });
});

describe('add (level by level)', () => {
  it('fills the first free spot, so the tree stays compact', () => {
    const { model, trace } = run(createBinaryTree(LEVELS), { type: 'add', value: '7' });
    const ten = nodeById(model, nodeById(model, model.root)!.right)!;
    expect(nodeById(model, ten.left)?.value).toBe('7');
    expect(lines(trace.steps)).toEqual(['add-find', 'add-link']);
  });

  it('starts an empty tree, and stops when full', () => {
    expect(run(createBinaryTree(), { type: 'add', value: '7' }).model.root).not.toBeNull();
    const full = createBinaryTree(
      Array.from({ length: config.engine.maxItems }, (_, i) => String(i)),
    );
    expect(run(full, { type: 'add', value: '7' }).trace.error?.code).toBe('tree.full');
  });
});

describe('binary search tree', () => {
  const tree = createBst(BST_VALUES);

  it('searches down one path: left when smaller, right when larger', () => {
    const { trace } = run(tree, { type: 'search', value: '6' });
    expect(lines(trace.steps)).toEqual(['bst-left', 'bst-right', 'bst-found']);
    expect(trace.result).toBe('6');
    expect(last(trace.steps).counters.comparisons).toBe(3);
  });

  it('shows a dashed node where a missing value would be', () => {
    const { trace } = run(tree, { type: 'search', value: '7' });
    expect(lines(trace.steps).at(-1)).toBe('bst-missing');
    const ghost = last(trace.steps).scene.elements.find((e) => e.id === GHOST_ID) as Cell;
    expect(ghost).toMatchObject({ value: '7', state: 'error' });
    expect(ghost.slot).toMatchObject({ type: 'tree-node', index: 1 });
    expect(trace.error).toBeUndefined();
  });

  it('inserts where the search ends, and keeps the tree ordered', () => {
    const { model, trace } = run(tree, { type: 'insert', value: '7' });
    expect(inorder(model)).toEqual(['1', '3', '6', '7', '8', '10', '14']);
    expect(lines(trace.steps)).toEqual(['ins-left', 'ins-right', 'ins-right', 'ins-link']);
  });

  it('leaves a repeat out, and starts an empty tree at the root', () => {
    const repeat = run(tree, { type: 'insert', value: '6' });
    expect(repeat.model).toBe(tree);
    expect(lines(repeat.trace.steps).at(-1)).toBe('ins-duplicate');
    const first = run(createBst(), { type: 'insert', value: '5' });
    expect(lines(first.trace.steps)).toEqual(['ins-root']);
  });

  it('finds the minimum and maximum at the far left and right', () => {
    expect(run(tree, { type: 'min' }).trace.result).toBe('1');
    expect(run(tree, { type: 'max' }).trace.result).toBe('14');
    expect(lines(run(tree, { type: 'max' }).trace.steps)).toEqual([
      'max-walk',
      'max-walk',
      'max-found',
    ]);
    expect(lines(run(createBst(), { type: 'min' }).trace.steps)).toEqual(['min-empty']);
  });

  it('deletes a leaf', () => {
    const { model, trace } = run(tree, { type: 'delete', value: '1' });
    expect(inorder(model)).toEqual(['3', '6', '8', '10', '14']);
    expect(trace.steps.at(-1)!.caption).toMatchObject({ key: 'bst.delete.leaf' });
  });

  it('deletes a node with one child by lifting the child into its place', () => {
    const { model } = run(tree, { type: 'delete', value: '10' });
    expect(inorder(model)).toEqual(['1', '3', '6', '8', '14']);
    expect(nodeById(model, nodeById(model, model.root)!.right)!.value).toBe('14');
  });

  it('deletes a node with two children using its in-order successor', () => {
    const { model, trace } = run(tree, { type: 'delete', value: '3' });
    expect(inorder(model)).toEqual(['1', '6', '8', '10', '14']);
    // 3's node now holds 6, its successor; the old 6 is gone.
    expect(nodeById(model, nodeById(model, model.root)!.left)!.value).toBe('6');
    expect(lines(trace.steps)).toEqual([
      'del-left',
      'del-found',
      'del-succ',
      'del-copy',
      'del-unlink',
    ]);
  });

  it('deletes the root, whichever case it is', () => {
    expect(inorder(run(tree, { type: 'delete', value: '8' }).model)).toEqual([
      '1',
      '3',
      '6',
      '10',
      '14',
    ]);
    const lone = run(createBst(['5', '9']), { type: 'delete', value: '5' });
    expect(values(lone.model, levelOrderIds(lone.model))).toEqual(['9']);
    expect(run(createBst(['5']), { type: 'delete', value: '5' }).model.root).toBeNull();
  });

  it('stops with an error when the value is not there', () => {
    const { trace, model } = run(tree, { type: 'delete', value: '7' });
    expect(trace.error?.code).toBe('bst.not-found');
    expect(model).toBe(tree);
    expect(run(createBst(), { type: 'delete', value: '7' }).trace.error?.code).toBe(
      'bst.not-found',
    );
  });

  it('degrades to a walk down every node when built from sorted values', () => {
    const line = createBst(['1', '2', '3', '4', '5', '6']);
    expect(run(line, { type: 'search', value: '6' }).trace.steps).toHaveLength(6);
    expect(run(tree, { type: 'search', value: '14' }).trace.steps).toHaveLength(3);
  });
});

describe('scenes', () => {
  it('describes the tree for screen readers', () => {
    const { trace } = run(createBst(BST_VALUES), { type: 'search', value: '6' });
    expect(last(trace.steps).a11y).toBe(
      'Binary search tree of 6 nodes, root 8, height 2. In order: 1, 3, 6, 8, 10, 14. cur at 6. Found 6.',
    );
    const { trace: walk } = run(createBinaryTree(['1']), { type: 'preorder' });
    expect(walk.steps[0]!.a11y).toContain('visit order: 1.');
  });

  it('tells the renderer it is binary, with an edge per child', () => {
    const { trace } = run(createBst(BST_VALUES), { type: 'min' });
    const scene = trace.steps[0]!.scene;
    expect(scene).toMatchObject({ renderer: 'tree', meta: { kind: 'binary', size: 6, height: 2 } });
    expect(scene.elements.filter((e) => e.kind === 'edge')).toHaveLength(5);
  });
});
