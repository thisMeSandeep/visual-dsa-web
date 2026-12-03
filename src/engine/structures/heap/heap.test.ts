import { describe, it, expect } from 'vitest';
import { config } from '@/config';

import type { SceneElement, Step } from '../../core/types';
import { createHeap, isHeap, traceHeap, type HeapModel, type HeapOperation } from './index';
import { ARRAY_ROW, arrayCellId, heapEdgeId } from './to-scene';

type Cell = Extract<SceneElement, { kind: 'cell' }>;

//        2
//      /   \
//     4     3
//    / \   / \
//   9   7 8  10
const HEAP = ['2', '4', '3', '9', '7', '8', '10'];

const values = (heap: HeapModel) => heap.items.map((item) => item.value);
const lines = (steps: readonly Step[]) => steps.map((step) => step.codeLine ?? '-');
const run = (heap: HeapModel, operation: HeapOperation) => traceHeap(heap, operation);

describe('creating heaps', () => {
  it('keeps values in the order given, or arranges them into a heap', () => {
    expect(values(createHeap(['5', '1', '3']))).toEqual(['5', '1', '3']);
    expect(isHeap(createHeap(['5', '1', '3']))).toBe(false);
    expect(isHeap(createHeap(['9', '4', '7', '1', '8', '2', '5'], { heapify: true }))).toBe(true);
    const max = createHeap(['1', '2', '3', '4'], { kind: 'max', heapify: true });
    expect(values(max)[0]).toBe('4');
    expect(isHeap(max)).toBe(true);
  });

  it('refuses non-numbers and too many items', () => {
    expect(() => createHeap(['x'])).toThrow(RangeError);
    const many = Array.from({ length: config.engine.maxItems + 1 }, (_, i) => String(i));
    expect(() => createHeap(many)).toThrow(RangeError);
  });
});

describe('insert', () => {
  it('adds at the end, then sifts up past every larger parent', () => {
    const { model, trace } = run(createHeap(HEAP), { type: 'insert', value: '1' });
    expect(values(model)).toEqual(['1', '2', '3', '4', '7', '8', '10', '9']);
    expect(isHeap(model)).toBe(true);
    expect(lines(trace.steps)).toEqual([
      'ins-append',
      'up-compare',
      'up-swap',
      'up-compare',
      'up-swap',
      'up-compare',
      'up-swap',
      'up-done',
    ]);
    expect(trace.steps.at(-1)!.counters.swaps).toBe(3);
  });

  it('stops as soon as the parent is in order', () => {
    const { model, trace } = run(createHeap(HEAP), { type: 'insert', value: '50' });
    expect(values(model).at(-1)).toBe('50');
    expect(lines(trace.steps)).toEqual(['ins-append', 'up-done']);
  });

  it('sifts the other way in a max-heap', () => {
    const max = createHeap(['9', '5', '7'], { kind: 'max' });
    const { model } = run(max, { type: 'insert', value: '8' });
    expect(values(model)).toEqual(['9', '8', '7', '5']);
  });

  it('starts an empty heap, and refuses one too many', () => {
    expect(lines(run(createHeap(), { type: 'insert', value: '4' }).trace.steps)).toEqual([
      'ins-append',
    ]);
    const full = createHeap(Array.from({ length: config.engine.maxItems }, (_, i) => String(i)));
    expect(run(full, { type: 'insert', value: '4' }).trace.error?.code).toBe('heap.full');
  });
});

describe('extract', () => {
  it('takes the root, moves the last item up, and sifts it down', () => {
    const { model, trace } = run(createHeap(HEAP), { type: 'extract' });
    expect(trace.result).toBe('2');
    expect(values(model)).toEqual(['3', '4', '8', '9', '7', '10']);
    expect(isHeap(model)).toBe(true);
    expect(lines(trace.steps)).toEqual([
      'ext-root',
      'ext-move',
      'down-compare',
      'down-swap',
      'down-compare',
      'down-swap',
      'down-done',
    ]);
  });

  it('empties a one-item heap, and fails on an empty one', () => {
    const one = run(createHeap(['5']), { type: 'extract' });
    expect(one.model.items).toEqual([]);
    expect(one.trace.result).toBe('5');
    expect(run(createHeap(), { type: 'extract' }).trace.error?.code).toBe('heap.empty');
  });

  it('comes out in sorted order when extracted again and again', () => {
    let heap = createHeap(['9', '4', '7', '1', '8', '2', '5'], { heapify: true });
    const out: string[] = [];
    while (heap.items.length > 0) {
      const { model, trace } = run(heap, { type: 'extract' });
      out.push(trace.result!);
      heap = model;
    }
    expect(out).toEqual(['1', '2', '4', '5', '7', '8', '9']);
  });
});

describe('peek, build and the array layout', () => {
  it('peeks at the root in one step', () => {
    const { trace } = run(createHeap(HEAP), { type: 'peek' });
    expect(trace.result).toBe('2');
    expect(lines(trace.steps)).toEqual(['peek-read']);
    expect(lines(run(createHeap(), { type: 'peek' }).trace.steps)).toEqual(['peek-empty']);
  });

  it('builds a heap bottom up, from the last parent back to the root', () => {
    const { model, trace } = run(createHeap(['9', '4', '7', '1', '8', '2', '5']), {
      type: 'build',
    });
    expect(isHeap(model)).toBe(true);
    expect(values(model)[0]).toBe('1');
    const starts = trace.steps.filter((step) => step.codeLine === 'build-node');
    expect(starts.map((step) => step.vars?.i)).toEqual(['2', '1', '0']);
  });

  it('builds from given values and kind', () => {
    const { model } = run(createHeap(), { type: 'build', values: ['1', '5', '3'], kind: 'max' });
    expect(model.kind).toBe('max');
    expect(values(model)).toEqual(['5', '1', '3']);
  });

  it('walks the indices and works out a node’s family', () => {
    const walk = run(createHeap(HEAP), { type: 'order' }).trace.steps;
    expect(walk).toHaveLength(HEAP.length + 1);
    const family = run(createHeap(HEAP), { type: 'family', index: 1 }).trace.steps;
    expect(family[0]!.caption).toMatchObject({
      key: 'heap.family.children',
      params: { left: 3, right: 4, children: '9 and 7' },
    });
    expect(family[1]!.caption).toMatchObject({ key: 'heap.family.parent', params: { parent: 0 } });
    expect(run(createHeap(HEAP), { type: 'family', index: 9 }).trace.error?.code).toBe(
      'heap.no-index',
    );
  });
});

describe('scenes', () => {
  it('draws each item as a tree node and an array cell in the same state', () => {
    const { trace } = run(createHeap(HEAP), { type: 'insert', value: '1' });
    const scene = trace.steps[1]!.scene;
    const node = scene.elements.find((e) => e.id === 'item-7') as Cell;
    const cell = scene.elements.find((e) => e.id === arrayCellId('item-7')) as Cell;
    expect(node.state).toBe('active');
    expect(cell.state).toBe('active');
    expect(cell.slot).toEqual({ type: 'row', row: ARRAY_ROW, index: 7 });
    expect(node.slot).toEqual({ type: 'tree-node', index: 0, parent: 'item-3' });
    expect(scene.meta).toMatchObject({ rows: ARRAY_ROW, indexed: ARRAY_ROW, top: '2' });
  });

  it('keeps edges by position, so they stay put while items swap along them', () => {
    const { trace } = run(createHeap(HEAP), { type: 'insert', value: '1' });
    const before = trace.steps[1]!.scene.elements.find((e) => e.id === heapEdgeId(7));
    const after = trace.steps[2]!.scene.elements.find((e) => e.id === heapEdgeId(7));
    expect(before).toMatchObject({ from: 'item-3', to: 'item-7' });
    expect(after).toMatchObject({ from: 'item-7', to: 'item-3' });
  });

  it('describes the heap for screen readers', () => {
    expect(run(createHeap(HEAP), { type: 'peek' }).trace.steps[0]!.a11y).toBe(
      'Min-heap of 7 items. Array: 2, 4, 3, 9, 7, 8, 10. Root 2, the smallest. 2 is at the top.',
    );
  });
});
