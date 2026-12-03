import { describe, it, expect } from 'vitest';
import type { SceneElement, Step } from '../../core/types';
import {
  balanceOf,
  createAvl,
  createBst,
  height,
  inorderIds,
  levelOrderIds,
  nodeById,
  rotated,
  traceTree,
  type TreeModel,
} from './index';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const values = (tree: TreeModel, ids: string[]) => ids.map((id) => nodeById(tree, id)!.value);
const levels = (tree: TreeModel) => values(tree, levelOrderIds(tree));
const inorder = (tree: TreeModel) => values(tree, inorderIds(tree));
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine ?? '-');
const keys = (steps: readonly Step[]) =>
  steps.map((step) => ('key' in step.caption ? step.caption.key : ''));

/** Every node's balance is −1, 0 or +1. */
const isBalanced = (tree: TreeModel) =>
  levelOrderIds(tree).every((id) => Math.abs(balanceOf(tree, id)) <= 1);

describe('AVL model', () => {
  it('stays balanced however values arrive, even sorted', () => {
    const sorted = createAvl(['1', '2', '3', '4', '5', '6', '7']);
    expect(isBalanced(sorted)).toBe(true);
    expect(height(sorted)).toBe(2);
    expect(levels(sorted)).toEqual(['4', '2', '6', '1', '3', '5', '7']);
    // The same values in a plain BST make a line.
    expect(height(createBst(['1', '2', '3', '4', '5', '6', '7']))).toBe(6);
  });

  it('rotates without changing the in-order sequence', () => {
    const tree = createBst(['8', '3', '10', '1', '6']);
    const right = rotated(tree, tree.root!, 'right');
    expect(levels(right)).toEqual(['3', '1', '8', '6', '10']);
    expect(inorder(right)).toEqual(inorder(tree));
    expect(levels(rotated(right, right.root!, 'left'))).toEqual(levels(tree));
  });
});

describe('AVL insert', () => {
  it.each([
    ['LL', ['30', '20'], '10', 'avl-ll', ['rot-right']],
    ['RR', ['10', '20'], '30', 'avl-rr', ['rot-left']],
    ['LR', ['30', '10'], '20', 'avl-lr', ['rot-left', 'rot-right']],
    ['RL', ['10', '30'], '20', 'avl-rl', ['rot-right', 'rot-left']],
  ] as const)('fixes the %s case', (_, start, value, caseLine, rotations) => {
    const { model, trace } = traceTree(createAvl(start), { type: 'insert', value });
    expect(levels(model)).toEqual(['20', '10', '30']);
    const fixLines = lines(trace.steps).filter(
      (line) => line.startsWith('avl-') || line.startsWith('rot-'),
    );
    expect(fixLines).toEqual(['avl-update', caseLine, ...rotations]);
    expect(keys(trace.steps).at(-1)).toBe('avl.fixed.insert');
  });

  it('checks each node on the way up, and stops when nothing is off', () => {
    const tree = createAvl(['20', '10', '30', '5', '15', '40']);
    const { model, trace } = traceTree(tree, { type: 'insert', value: '3' });
    expect(isBalanced(model)).toBe(true);
    expect(lines(trace.steps).filter((line) => line === 'avl-update')).toHaveLength(3);
    expect(keys(trace.steps).at(-1)).toBe('avl.balanced');
  });

  it('rebalances below the root when that is where the tilt is', () => {
    const tree = createAvl(['20', '10', '30', '5', '15', '40', '3']);
    const { model } = traceTree(tree, { type: 'insert', value: '1' });
    expect(isBalanced(model)).toBe(true);
    expect(values(model, [model.root!])).toEqual(['20']);
    expect(inorder(model)).toEqual(['1', '3', '5', '10', '15', '20', '30', '40']);
  });

  it('leaves a repeat out without checking anything', () => {
    const tree = createAvl(['2', '1', '3']);
    const { model, trace } = traceTree(tree, { type: 'insert', value: '1' });
    expect(model).toBe(tree);
    expect(lines(trace.steps)).not.toContain('avl-update');
  });
});

describe('AVL delete', () => {
  it('rebalances after removing a leaf tips its ancestor', () => {
    const tree = createAvl(['20', '10', '30', '5', '15', '40', '3']);
    const { model, trace } = traceTree(tree, { type: 'delete', value: '40' });
    expect(isBalanced(model)).toBe(true);
    expect(values(model, [model.root!])).toEqual(['10']);
    expect(lines(trace.steps)).toContain('avl-ll');
  });

  it('keeps checking up to the root, since a fix can shorten a subtree', () => {
    const tree = createAvl(['5', '2', '8', '1', '3', '7', '10', '4', '6', '9', '11', '12']);
    expect(isBalanced(tree)).toBe(true);
    const { model, trace } = traceTree(tree, { type: 'delete', value: '1' });
    expect(isBalanced(model)).toBe(true);
    expect(keys(trace.steps).at(-1)).toBe('avl.balanced');
    expect(inorder(model)).toEqual(['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']);
  });

  it('rebalances above the successor when a node with two children goes', () => {
    const tree = createAvl(['20', '10', '30', '5', '15', '25', '40', '35']);
    const { model } = traceTree(tree, { type: 'delete', value: '30' });
    expect(isBalanced(model)).toBe(true);
    expect(inorder(model)).toEqual(['5', '10', '15', '20', '25', '35', '40']);
  });

  it('fails like a BST when the value is not there', () => {
    const { trace } = traceTree(createAvl(['2', '1', '3']), { type: 'delete', value: '9' });
    expect(trace.error?.code).toBe('bst.not-found');
  });
});

describe('AVL scenes', () => {
  it('shows each node’s balance factor under its value', () => {
    const { trace } = traceTree(createAvl(['30', '20']), { type: 'insert', value: '10' });
    const tilted = trace.steps.find((step) => step.codeLine === 'avl-ll')!;
    const root = tilted.scene.elements.find((e) => e.kind === 'cell' && e.value === '30') as Cell;
    expect(root.detail).toBe('+2');
    expect(tilted.a11y).toContain('Out of balance: 30 (+2).');
    expect(tilted.scene.meta?.tree).toBe('avl');
    // A plain BST shows no balance factors.
    const plain = traceTree(createBst(['2']), { type: 'min' }).trace.steps[0]!.scene;
    expect((plain.elements[0] as Cell).detail).toBeUndefined();
  });

  it('works out every balance, children first', () => {
    const { trace } = traceTree(createAvl(['2', '1', '3']), { type: 'balances' });
    expect(keys(trace.steps)).toEqual(['avl.check', 'avl.check', 'avl.check', 'avl.balances.ok']);
    expect(trace.steps[0]!.caption).toMatchObject({ params: { value: '1', balance: '0' } });
  });
});
