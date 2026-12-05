/**
 * Heap sort (ALGORITHM-CATALOG A7), on the heap's own model. Build a max-heap in place, so the
 * largest item is at the root; swap it with the last item of the heap, where it belongs for good;
 * shrink the heap by one; sift the new root down; repeat. The sorted part grows at the back of
 * the array as the heap shrinks at the front, so it needs no extra space.
 *
 * Code line ids used: build-start, build-node and the down-* lines (from operations.ts), plus
 * sort-swap, sort-placed, sort-sift and sort-done. Caption keys: the `heap-sort.*` keys in
 * content/captions.ts, and the heap's own for building and sifting.
 */
import { runTrace } from '../../core/tracer';
import type { Trace } from '../../core/types';
import { describeHeap } from './describe';
import { createHeap, heapSize, isHeap, swapped, type HeapModel } from './model';
import { build, siftDown, type HeapTracer } from './operations';
import { heapToScene } from './to-scene';

/** An array to heap sort: a max-heap's model (not a heap yet) with nothing sorted. */
export function createHeapSort(values: readonly string[] = []): HeapModel {
  return { ...createHeap(values, { kind: 'max' }), sorted: 0 };
}

const valueAt = (t: HeapTracer, i: number) => t.model.items[i]?.value ?? '–';

/** Marks the whole array sorted, saying why the heap's last item needs no move. */
function finish(t: HeapTracer): void {
  const n = t.model.items.length;
  if (n < 2) {
    t.update((heap) => ({ ...heap, sorted: n }));
    t.step({
      line: 'sort-done',
      caption: { key: n === 0 ? 'sort.trivial.empty' : 'sort.trivial.one' },
    });
    return;
  }
  if (heapSize(t.model) === 0) {
    t.step({ line: 'sort-done', caption: { key: 'heap-sort.already' } });
    return;
  }
  const value = valueAt(t, 0);
  t.update((heap) => ({ ...heap, sorted: n }));
  t.step({
    line: 'sort-done',
    caption: { key: 'heap-sort.last', params: { value } },
    annotations: { highlight: { 0: 'found' } },
  });
}

/**
 * One round: swap the root (the largest item left) with the heap's last item, which puts it in
 * its final place, then sift the new root down inside the smaller heap. With one item left, the
 * array is sorted. Refused before the max-heap is built, since the root mightn't be the largest.
 */
export function round(t: HeapTracer): void {
  const m = heapSize(t.model);
  if (m < 2) {
    finish(t);
    return;
  }
  if (!isHeap(t.model)) {
    t.fail(
      'heap-sort.not-heap',
      { key: 'heap-sort.not-heap', params: { value: valueAt(t, 0) } },
      { annotations: { container: 'error' } },
    );
    return;
  }
  const last = m - 1;
  const top = valueAt(t, 0);
  const end = valueAt(t, last);
  t.count('reads', 2);
  t.step({
    line: 'sort-swap',
    caption: {
      key: last === 1 ? 'heap-sort.swap.two' : 'heap-sort.swap',
      params: { value: top, last: end, index: last },
    },
    annotations: { highlight: { 0: 'active', [last]: 'active' } },
    vars: { end: last },
  });
  t.update((heap) => ({ ...swapped(heap, 0, last), sorted: (heap.sorted ?? 0) + 1 }));
  t.count('swaps');
  t.count('writes', 2);
  t.step({
    line: 'sort-placed',
    caption: {
      key: last === 1 ? 'heap-sort.placed.one' : 'heap-sort.placed',
      params: { value: top, index: last, size: last },
    },
    annotations: { highlight: { 0: 'swapping', [last]: 'swapping' } },
    vars: { end: last },
  });
  if (last === 1) {
    finish(t);
    return;
  }
  t.step({
    line: 'sort-sift',
    caption: { key: 'heap-sort.sift', params: { value: end } },
    annotations: { highlight: { 0: 'active' } },
    vars: { end: last },
  });
  siftDown(t, 0, 'visited');
}

/**
 * The whole sort: build the max-heap first (unless rounds have already begun), then a round at
 * a time until the heap has one item.
 */
export function heapSort(t: HeapTracer): void {
  const n = t.model.items.length;
  if (n < 2) {
    finish(t);
    return;
  }
  if ((t.model.sorted ?? 0) === 0) build(t);
  if (heapSize(t.model) < 2) {
    finish(t);
    return;
  }
  // The last round finishes the sort itself.
  while (heapSize(t.model) > 1) round(t);
}

export type HeapSortOperation =
  /** The whole sort, of the current array or of `values` when given. */
  | { type: 'sort'; values?: readonly string[] }
  /** Builds the max-heap that the rounds take from. */
  | { type: 'build' }
  /** One round: the largest item to the end of the heap, then sift down. */
  | { type: 'round' };

/** Runs one heap sort operation on `model`: the trace to play, and the array to continue from. */
export function traceHeapSort(
  model: HeapModel,
  operation: HeapSortOperation,
): { trace: Trace; model: HeapModel } {
  const start =
    operation.type === 'sort' && operation.values
      ? createHeapSort(operation.values)
      : operation.type === 'build'
        ? { ...model, kind: 'max' as const, sorted: 0 }
        : model;
  return runTrace(
    {
      operation: `heap-sort.${operation.type}`,
      model: start,
      toScene: heapToScene,
      describe: describeHeap,
    },
    (t) => {
      switch (operation.type) {
        case 'sort':
          heapSort(t);
          return;
        case 'build':
          build(t);
          return;
        case 'round':
          round(t);
          return;
      }
    },
  );
}
