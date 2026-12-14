import { createForest, forestToScene, traceForest } from '@/engine/structures/union-find';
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
import {
  createBinaryTree,
  returnId,
  ROWS,
  traceTree,
  traceTreeDfs,
} from '@/engine/structures/tree';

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

  describe('markers: what each call returned', () => {
    const tree = createBinaryTree(['8', '3', '5', '6', '1', null, '9']);
    const { trace } = traceTreeDfs(tree, { type: 'pathSum', target: 99 });
    const first = layoutTree(trace.steps[0]!.scene, SIZES);
    const end = layoutTree(trace.steps.at(-1)!.scene, SIZES);
    const node = (value: string) =>
      end.drawables.find(
        (d): d is BoxDrawable => d.kind === 'box' && !!d.round && d.value === value,
      )!;
    const marker = (value: string) => byId<TextDrawable>(end.drawables, returnId(node(value).id))!;
    /** A marker's left and right edges. */
    const span = (text: TextDrawable) => {
      const width = text.text.length * SIZES.fontLabel * SIZES.monoAdvance;
      return text.align === 'right' ? [text.x - width, text.x] : [text.x, text.x + width];
    };

    it('sit halfway up the edge to the parent, on its outer side', () => {
      const parent = centre(node('3'));
      for (const [value, align] of [
        ['6', 'right'],
        ['1', 'left'],
      ] as const) {
        const child = centre(node(value));
        const text = marker(value);
        expect(text.align).toBe(align);
        expect(text.y).toBeCloseTo((child.y + parent.y) / 2);
        // Outside the edge where it passes the text.
        const middle = (child.x + parent.x) / 2;
        if (align === 'right') expect(text.x).toBeLessThan(middle);
        else expect(text.x).toBeGreaterThan(middle);
      }
    });

    it('sit beside the root, which has no edge', () => {
      const root = node('8');
      expect(marker('8')).toMatchObject({ align: 'left', y: centre(root).y });
      expect(marker('8').x).toBeGreaterThan(root.x + root.width);
    });

    it('never touch each other or leave the drawing, even between cousins', () => {
      // 1 is 3's right child and 9 is 5's, so on this tree give 5 a left child too.
      const full = createBinaryTree(['8', '3', '5', '6', '1', '2', '9']);
      const { trace: walk } = traceTreeDfs(full, { type: 'pathSum', target: 99 });
      const layout = layoutTree(walk.steps.at(-1)!.scene, SIZES);
      const texts = layout.drawables.filter(
        (d): d is TextDrawable => d.kind === 'text' && d.id.startsWith('return-'),
      );
      expect(texts).toHaveLength(7);
      for (const text of texts) {
        const [left, right] = span(text);
        expect(left).toBeGreaterThanOrEqual(0);
        expect(right).toBeLessThanOrEqual(layout.width);
        for (const other of texts) {
          if (other === text || other.y !== text.y) continue;
          const [otherLeft, otherRight] = span(other);
          expect(right! < otherLeft! || otherRight! < left!, `${text.id} and ${other.id}`).toBe(
            true,
          );
        }
      }
    });

    it('keep their room from the first step, so the tree doesn’t move as they appear', () => {
      expect(end.width).toBe(first.width);
      expect(end.height).toBe(first.height);
      const root = (layout: typeof first) =>
        layout.drawables.find((d): d is BoxDrawable => d.kind === 'box' && d.value === '8')!;
      expect(root(end).x).toBe(root(first).x);
    });

    it('are orange as they arrive, then quiet, and green on the answer', () => {
      const tone = (scene: Parameters<typeof layoutTree>[0], value: string) =>
        byId<TextDrawable>(layoutTree(scene, SIZES).drawables, returnId(node(value).id))?.tone;
      const leaf = trace.steps.findIndex((step) => step.codeLine === 'ps-leaf');
      expect(tone(trace.steps[leaf]!.scene, '6')).toBe('signal-ink');
      expect(tone(trace.steps[leaf + 1]!.scene, '6')).toBe('ink-2');
      const hit = traceTreeDfs(tree, { type: 'pathSum', target: 12 }).trace.steps.at(-1)!;
      expect(tone(hit.scene, '1')).toBe('success-ink');
    });
  });
});

describe('a forest', () => {
  const joins = ['B', 'C', 'D', 'E'];
  const models = joins.reduce(
    (all, b) => [...all, traceForest(all.at(-1)!, { type: 'unionByRank', a: 'A', b }).model],
    [createForest({ items: 'ABCDE', ranks: true })],
  );
  const layouts = models.map((model) => layoutTree(forestToScene(model), SIZES));

  it('keeps one size as groups join', () => {
    const [first, ...rest] = layouts;
    for (const { width, height } of rest) {
      expect({ width, height }).toEqual({ width: first!.width, height: first!.height });
    }
  });

  it('puts an item under its parent, with an arrow up', () => {
    const { drawables } = layouts[1]!;
    const find = (id: string) => drawables.find((d) => d.id === id);
    const [child, parent] = [find('item-B') as BoxDrawable, find('item-A') as BoxDrawable];
    expect(child.y).toBeGreaterThan(parent.y);
    const arrow = find('up-B');
    expect(arrow).toMatchObject({ kind: 'line', arrow: true, y2: parent.y + parent.height });
  });

  it('keeps room for the ranks, so the first union by rank moves nothing', () => {
    const start = createForest({ items: 'ABCDE', rankRoom: true });
    const { trace } = traceForest(start, { type: 'unionByRank', a: 'A', b: 'B' });
    const [before, after] = [forestToScene(start), trace.steps[0]!.scene].map((scene) =>
      layoutTree(scene, SIZES),
    );
    expect(after!.drawables.some(({ id }) => id === 'rank-A')).toBe(true);
    expect([after!.width, after!.height]).toEqual([before!.width, before!.height]);
  });

  it('writes the items under the parent row, not numbers', () => {
    const under = layouts[0]!.drawables.filter((d) => d.id.startsWith('row-index-parent'));
    expect(under.map((d) => (d.kind === 'text' ? d.text : ''))).toEqual([...'ABCDE']);
  });
});
