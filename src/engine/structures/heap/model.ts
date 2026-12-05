/**
 * Binary heaps (ALGORITHM-CATALOG T3): an array read as a complete binary tree, where index i's
 * children are at 2i + 1 and 2i + 2. A min-heap keeps every parent ≤ its children, so the
 * smallest value is at index 0; a max-heap the other way round. Plain immutable data plus pure
 * functions; operations.ts moves one item per step, the way the code does.
 */
import { config } from '@/config';

export type HeapKind = 'min' | 'max';

export type HeapItem = Readonly<{
  /** Stable across steps, so the canvas can follow an item as it swaps up or down. */
  id: string;
  value: string;
}>;

export type HeapModel = Readonly<{
  /** In array order: index 0 is the root. */
  items: readonly HeapItem[];
  kind: HeapKind;
  /** Next item id number; only ever grows. */
  nextId: number;
  /**
   * Heap sort: how many items at the end of the array are sorted and no longer part of the heap.
   * Absent (0) for a plain heap.
   */
  sorted?: number;
}>;

const { maxItems } = config.engine;

export const heapItemId = (n: number) => `item-${n}`;

/** How many items are in the heap: all of them, less heap sort's sorted tail. */
export const heapSize = (heap: HeapModel) => heap.items.length - (heap.sorted ?? 0);

export const parentIndex = (i: number) => Math.floor((i - 1) / 2);
export const leftIndex = (i: number) => 2 * i + 1;
export const rightIndex = (i: number) => 2 * i + 2;

/** Whether `a` belongs above `b`: smaller in a min-heap, larger in a max-heap. */
export const goesAbove = (kind: HeapKind, a: string, b: string) =>
  kind === 'min' ? Number(a) < Number(b) : Number(a) > Number(b);

/** The heap with the items at indices `i` and `j` traded. */
export function swapped(heap: HeapModel, i: number, j: number): HeapModel {
  const items = [...heap.items];
  [items[i], items[j]] = [items[j]!, items[i]!];
  return { ...heap, items };
}

/** Whether every parent in the heap belongs above its children (a sorted tail isn't checked). */
export function isHeap(heap: HeapModel): boolean {
  return heap.items
    .slice(0, heapSize(heap))
    .every(
      (item, i) => i === 0 || !goesAbove(heap.kind, item.value, heap.items[parentIndex(i)]!.value),
    );
}

/**
 * A heap of `values`, in the order given. They needn't form a heap yet (building one is a
 * lesson); `heapify` arranges them into one first, without tracing.
 */
export function createHeap(
  values: readonly string[] = [],
  options: { kind?: HeapKind; heapify?: boolean } = {},
): HeapModel {
  if (values.length > maxItems) {
    throw new RangeError(`A heap here holds at most ${maxItems} items, got ${values.length}`);
  }
  const bad = values.find((value) => !Number.isFinite(Number(value)));
  if (bad !== undefined) throw new RangeError(`A heap holds numbers, got "${bad}"`);
  let heap: HeapModel = {
    items: values.map((value, i) => ({ id: heapItemId(i), value })),
    kind: options.kind ?? 'min',
    nextId: values.length,
  };
  if (options.heapify) {
    for (let i = parentIndex(heap.items.length - 1); i >= 0; i--) heap = siftedDown(heap, i);
  }
  return heap;
}

/** The heap with the item at `i` moved down until it's above both its children (no tracing). */
function siftedDown(heap: HeapModel, i: number): HeapModel {
  let next = heap;
  for (let at = i; ;) {
    const child = betterChild(next, at);
    if (
      child === undefined ||
      !goesAbove(next.kind, next.items[child]!.value, next.items[at]!.value)
    ) {
      return next;
    }
    next = swapped(next, at, child);
    at = child;
  }
}

/**
 * The child of `i` that belongs higher (the smaller in a min-heap), if it has any in the heap.
 * Heap sort's sorted tail doesn't count.
 */
export function betterChild(heap: HeapModel, i: number): number | undefined {
  const left = leftIndex(i);
  const right = rightIndex(i);
  const size = heapSize(heap);
  if (left >= size) return undefined;
  if (right >= size) return left;
  return goesAbove(heap.kind, heap.items[right]!.value, heap.items[left]!.value) ? right : left;
}
