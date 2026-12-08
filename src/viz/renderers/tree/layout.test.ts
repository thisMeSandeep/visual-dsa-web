import { describe, it, expect } from 'vitest';
import {
  arrayCellId,
  ARRAY_ROW,
  createHeap,
  createMergeLists,
  createTopK,
  HEAP_ROW,
  traceHeap,
  traceMergeLists,
  traceTopK,
} from '@/engine/structures/heap';
import { createBinaryTree, ROWS, traceTree } from '@/engine/structures/tree';

import type { BoxDrawable, Drawable, LineDrawable, TextDrawable } from '../../canvas/types';
import { SIZES } from '../../sizes.fixture';
import { EMPTY_TREE_ID, layoutTree, treeNodeWidth } from './layout';
import { binaryTreeScene, edgeId, nodeId } from './tree.fixture';

const byId = <T extends Drawable>(drawables: Drawable[], id: string) =>
  drawables.find((d) => d.id === id) as T | undefined;

const box = (drawables: Drawable[], value: number) => byId<BoxDrawable>(drawables, nodeId(value))!;
const centre = (b: BoxDrawable) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

const BST = binaryTreeScene({
  value: 8,
  left: { value: 3, left: { value: 1 }, right: { value: 6 } },
  right: { value: 10, right: { value: 14, edge: 'active' } },
});

describe('layoutTree', () => {
  it('draws round nodes, one level per depth, children either side of their parent', () => {
    const { drawables } = layoutTree(BST, SIZES);
    const root = box(drawables, 8);
    const left = box(drawables, 3);
    const right = box(drawables, 10);
    expect(root).toMatchObject({ round: true, width: SIZES.nodeHeight, height: SIZES.nodeHeight });
    expect(root.y).toBe(0);
    expect(left.y).toBe(SIZES.nodeHeight + SIZES.treeLevelGap);
    expect(centre(left).x).toBeLessThan(centre(root).x);
    expect(centre(right).x).toBeGreaterThan(centre(root).x);
    // 14 is 10's right child, so it sits to the right of 10, not under it.
    expect(centre(box(drawables, 14)).x).toBeGreaterThan(centre(right).x);
  });

  it('runs edges from circle to circle, in the state the scene gives them', () => {
    const { drawables } = layoutTree(BST, SIZES);
    const root = centre(box(drawables, 8));
    const child = centre(box(drawables, 3));
    const edge = byId<LineDrawable>(drawables, edgeId(3))!;
    const r = SIZES.nodeHeight / 2;
    expect(Math.hypot(edge.x1 - root.x, edge.y1 - root.y)).toBeCloseTo(r);
    expect(Math.hypot(edge.x2 - child.x, edge.y2 - child.y)).toBeCloseTo(r);
    expect(edge).toMatchObject({ tone: 'edge', arrow: false });
    expect(byId(drawables, edgeId(14))).toMatchObject({ tone: 'signal' });
    // Edges come first, so nodes cover their ends.
    const firstBox = drawables.findIndex((d) => d.kind === 'box');
    const lastLine = drawables.findLastIndex((d) => d.kind === 'line' && d.id.startsWith('edge'));
    expect(lastLine).toBeLessThan(firstBox);
  });

  it('keeps node ids when the tree changes shape, so nodes move instead of reappearing', () => {
    const nodeIds = (drawables: Drawable[]) =>
      new Set(drawables.filter((d) => d.kind === 'box').map((d) => d.id));
    // A right rotation at 8: 3 becomes the root.
    const rotated = binaryTreeScene({
      value: 3,
      left: { value: 1 },
      right: { value: 8, left: { value: 6 }, right: { value: 10, right: { value: 14 } } },
    });
    const before = layoutTree(BST, SIZES).drawables;
    const after = layoutTree(rotated, SIZES).drawables;
    expect(box(after, 3).y).toBe(0);
    expect(box(after, 8).y).toBeGreaterThan(box(before, 8).y);
    expect(nodeIds(after)).toEqual(nodeIds(before));
  });

  it('stacks pointer labels under their node, with room kept below the last level', () => {
    const scene = binaryTreeScene({ value: 8, left: { value: 3 } }, [
      { label: 'cur', at: 3 },
      { label: 'root', at: 3 },
    ]);
    const { drawables, height } = layoutTree(scene, SIZES);
    const node = box(drawables, 3);
    const cur = byId<TextDrawable>(drawables, 'pointer-cur')!;
    const rootLabel = byId<TextDrawable>(drawables, 'pointer-root')!;
    expect(cur.x).toBe(centre(node).x);
    expect(cur.y).toBeGreaterThan(node.y + node.height);
    expect(rootLabel.y - cur.y).toBe(SIZES.fontLabel + SIZES.labelGap);
    expect(byId(drawables, 'pointer-cur-arrow')).toMatchObject({ arrow: true, tone: 'signal' });
    expect(height).toBeGreaterThan(rootLabel.y);

    // Without pointers the drawing is the height it would be with one.
    const plain = layoutTree(binaryTreeScene({ value: 8, left: { value: 3 } }), SIZES);
    const one = layoutTree(
      binaryTreeScene({ value: 8, left: { value: 3 } }, [{ label: 'cur', at: 8 }]),
      SIZES,
    );
    expect(plain.height).toBe(one.height);
  });

  it('widens nodes into pills for long values', () => {
    expect(treeNodeWidth({ value: '42' }, SIZES)).toBe(SIZES.nodeHeight);
    expect(treeNodeWidth({ value: '999' }, SIZES)).toBe(SIZES.nodeHeight);
    expect(treeNodeWidth({ value: 'f(10)' }, SIZES)).toBeGreaterThan(SIZES.nodeHeight);
  });

  it('measures the whole drawing, and shows null for an empty tree', () => {
    const { drawables, width } = layoutTree(BST, SIZES);
    const leftmost = box(drawables, 1);
    const rightmost = box(drawables, 14);
    expect(leftmost.x).toBe(0);
    expect(width).toBe(rightmost.x + rightmost.width);
    const empty = layoutTree(binaryTreeScene(undefined), SIZES);
    expect(empty.drawables).toEqual([expect.objectContaining({ id: EMPTY_TREE_ID, text: 'null' })]);
  });

  it('draws a traversal’s rows under the tree, with room for every node from the start', () => {
    const tree = createBinaryTree(['8', '3', '10']);
    const { trace } = traceTree(tree, { type: 'levelOrder' });
    const first = layoutTree(trace.steps[0]!.scene, SIZES);
    const end = layoutTree(trace.steps.at(-1)!.scene, SIZES);
    expect(end.width).toBe(first.width);
    expect(end.height).toBe(first.height);
    expect(byId<TextDrawable>(end.drawables, `row-label-${ROWS.visited}`)).toMatchObject({
      text: ROWS.visited,
    });
    const cells = end.drawables.filter(
      (d): d is BoxDrawable => d.kind === 'box' && d.id.startsWith('visited-'),
    );
    expect(cells.map((cell) => cell.value)).toEqual(['8', '3', '10']);
    const node = (value: string) =>
      end.drawables.find(
        (d): d is BoxDrawable => d.kind === 'box' && !!d.round && d.value === value,
      )!;
    expect(cells[0]!.y).toBeGreaterThan(node('3').y + SIZES.nodeHeight);
    expect(cells[1]!.x - cells[0]!.x).toBe(SIZES.cellWidth + SIZES.gap);
    // Three cells are wider than the three-node tree, so the tree is centred over them.
    expect(end.width).toBe(3 * (SIZES.cellWidth + SIZES.gap) - SIZES.gap);
    expect(centre(node('8')).x).toBeCloseTo(end.width / 2);
  });

  it('numbers an indexed row, and swaps its cells along an arc', () => {
    const heap = createHeap(['2', '4', '3', '9']);
    const { trace } = traceHeap(heap, { type: 'insert', value: '1' });
    const swap = trace.steps.find((step) => step.codeLine === 'up-swap')!;
    const { drawables } = layoutTree(swap.scene, SIZES);
    const index = byId<TextDrawable>(drawables, `row-index-${ARRAY_ROW}-4`)!;
    const cell = byId<BoxDrawable>(drawables, arrayCellId('item-4'))!;
    expect(index.text).toBe('4');
    expect(index.y).toBeGreaterThan(cell.y + cell.height);
    expect(cell).toMatchObject({ state: 'swapping', arc: true });
    // The plain rows of a traversal have no numbers.
    const walk = traceTree(createBinaryTree(['1']), { type: 'preorder' }).trace.steps[0]!.scene;
    expect(layoutTree(walk, SIZES).drawables.some((d) => d.id.startsWith('row-index-'))).toBe(
      false,
    );
  });

  it('keeps room for a heap of k and its rows, so nothing moves as the heap fills', () => {
    const { trace } = traceTopK(createTopK(['5', '2', '8', '1', '9', '3'], 3), 'largest');
    const first = layoutTree(trace.steps[0]!.scene, SIZES);
    const end = layoutTree(trace.steps.at(-1)!.scene, SIZES);
    expect(end.height).toBe(first.height);
    expect(end.width).toBe(first.width);
    const label = (layout: typeof first) =>
      byId<TextDrawable>(layout.drawables, `row-label-${HEAP_ROW}`)!;
    expect(label(end).y).toBe(label(first).y);
    // Six numbers make the rows wider than a three-node tree.
    expect(end.width).toBe(6 * (SIZES.cellWidth + SIZES.gap) - SIZES.gap);
  });

  it('says what an empty tree is when the scene names it', () => {
    const { trace } = traceTopK(createTopK(['5'], 1), 'largest');
    const empty = layoutTree(trace.steps[0]!.scene, SIZES);
    expect(byId<TextDrawable>(empty.drawables, EMPTY_TREE_ID)).toMatchObject({
      text: 'empty heap',
    });
  });

  it('keeps room in a row for cells still to come (a merge’s output)', () => {
    const { trace } = traceMergeLists(
      createMergeLists([
        ['1', '4'],
        ['2', '3', '5'],
      ]),
    );
    const first = layoutTree(trace.steps[0]!.scene, SIZES);
    const end = layoutTree(trace.steps.at(-1)!.scene, SIZES);
    expect(end.width).toBe(first.width);
    expect(end.height).toBe(first.height);
  });

  it('draws a table beside the tree and its rows, with room for every key', () => {
    const { trace } = traceTopK(createTopK(['4', '1', '4', '2'], 2), 'frequent');
    const first = layoutTree(trace.steps[0]!.scene, SIZES);
    const end = layoutTree(trace.steps.at(-1)!.scene, SIZES);
    expect(end.width).toBe(first.width);
    expect(end.height).toBe(first.height);
    const column = byId<TextDrawable>(end.drawables, 'table-column-count')!;
    const key = byId<TextDrawable>(end.drawables, 'table-label-4')!;
    const rowsWidth = 4 * (SIZES.cellWidth + SIZES.gap) - SIZES.gap;
    expect(key.x).toBe(rowsWidth + SIZES.sceneGap);
    expect(key.y).toBeLessThan(column.y + SIZES.nodeHeight + SIZES.gap);
    expect(byId<BoxDrawable>(end.drawables, 'count-4')).toMatchObject({ value: '2' });
  });
});
