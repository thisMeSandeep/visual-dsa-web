/**
 * Heap operations with tracing (ALGORITHM-CATALOG T3). Every step shows the tree and the array
 * together; sifting compares an item with its parent or child in one step and swaps them in the
 * next. Code line ids must match the `@line` markers in the topic's code samples.
 *
 * Code line ids used: ins-append, up-compare, up-swap, up-done (insert and sift up); ext-empty,
 * ext-root, ext-move, down-compare, down-swap, down-done (extract and sift down); peek-empty,
 * peek-read (peek); build-start, build-node (build). `order` and `family` show the array layout
 * and run no code. Caption keys: the `heap.*` keys in content/captions.ts.
 */
import { config } from '@/config';

import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Trace } from '../../core/types';
import { describeHeap } from './describe';
import {
  betterChild,
  createHeap,
  goesAbove,
  heapItemId,
  heapSize,
  leftIndex,
  parentIndex,
  rightIndex,
  swapped,
  type HeapKind,
  type HeapModel,
} from './model';
import { heapToScene, type HeapAnnotations } from './to-scene';

export type HeapTracer = Tracer<HeapModel, HeapAnnotations>;

const { maxItems } = config.engine;

/** The words captions use for this kind of heap. */
const words = (kind: HeapKind) =>
  kind === 'min'
    ? { better: 'smaller', top: 'smallest', name: 'min', lt: '<', ge: '≥' }
    : { better: 'larger', top: 'largest', name: 'max', lt: '>', ge: '≤' };

const valueAt = (t: HeapTracer, i: number) => t.model.items[i]?.value ?? '–';

/** `states` by index, plus the edge between a parent and child lit up when both are given. */
function pair(
  states: Readonly<Record<number, ElementState>>,
  edge?: number,
  edgeState: ElementState = 'active',
): HeapAnnotations {
  return { highlight: states, ...(edge === undefined ? {} : { edges: { [edge]: edgeState } }) };
}

/** Moves the item at `i` up while it belongs above its parent. */
function siftUp(t: HeapTracer, start: number): void {
  const w = words(t.model.kind);
  let i = start;
  while (i > 0) {
    const p = parentIndex(i);
    const value = valueAt(t, i);
    const parent = valueAt(t, p);
    t.count('comparisons');
    t.count('reads', 2);
    const vars = { i, parent: p };
    if (!goesAbove(t.model.kind, value, parent)) {
      t.step({
        line: 'up-done',
        caption: { key: 'heap.up.stop', params: { value, parent, ...w } },
        annotations: pair({ [i]: 'found', [p]: 'visited' }, i, 'visited'),
        vars,
      });
      return;
    }
    t.step({
      line: 'up-compare',
      caption: { key: 'heap.up.compare', params: { value, parent, ...w } },
      annotations: pair({ [i]: 'active', [p]: 'active' }, i),
      vars,
    });
    t.update((heap) => swapped(heap, i, p));
    t.count('swaps');
    t.count('writes', 2);
    t.step({
      line: 'up-swap',
      caption: { key: 'heap.up.swap', params: { value, index: p } },
      annotations: pair({ [i]: 'swapping', [p]: 'swapping' }, i),
      vars,
    });
    i = p;
  }
  t.step({
    line: 'up-done',
    caption: { key: 'heap.up.root', params: { value: valueAt(t, 0), ...w } },
    annotations: pair({ 0: 'found' }),
  });
}

/**
 * Moves the item at `start` down while a child in the heap belongs above it. `settled` is the
 * state of the item where it stops: heap sort passes 'visited', since its green means sorted.
 */
export function siftDown(t: HeapTracer, start: number, settled: ElementState = 'found'): void {
  const w = words(t.model.kind);
  let i = start;
  for (;;) {
    const value = valueAt(t, i);
    const child = betterChild(t.model, i);
    if (child === undefined) {
      t.step({
        line: 'down-done',
        caption: { key: 'heap.down.leaf', params: { value } },
        annotations: pair({ [i]: settled }),
        vars: { i },
      });
      return;
    }
    const childValue = valueAt(t, child);
    const hasTwo = rightIndex(i) < heapSize(t.model);
    // Reads the item and each child; with two children, compares them first.
    const children = hasTwo ? 2 : 1;
    t.count('comparisons', children);
    t.count('reads', children + 1);
    const vars = { i, child };
    if (!goesAbove(t.model.kind, childValue, value)) {
      t.step({
        line: 'down-done',
        caption: { key: 'heap.down.stop', params: { value, child: childValue, ...w } },
        annotations: pair({ [i]: settled, [child]: 'visited' }, child, 'visited'),
        vars,
      });
      return;
    }
    t.step({
      line: 'down-compare',
      caption: {
        key: hasTwo ? 'heap.down.compare' : 'heap.down.compare.one',
        params: { value, child: childValue, ...w },
      },
      annotations: pair({ [i]: 'active', [child]: 'active' }, child),
      vars,
    });
    t.update((heap) => swapped(heap, i, child));
    t.count('swaps');
    t.count('writes', 2);
    t.step({
      line: 'down-swap',
      caption: { key: 'heap.down.swap', params: { value, index: child } },
      annotations: pair({ [i]: 'swapping', [child]: 'swapping' }, child),
      vars,
    });
    i = child;
  }
}

/** Index by index: the array fills the tree level by level, left to right. */
export function order(t: HeapTracer): void {
  if (t.model.items.length === 0) {
    t.step({ caption: { key: 'heap.empty' } });
    return;
  }
  const visited: Record<number, ElementState> = {};
  t.model.items.forEach((item, i) => {
    t.step({
      caption: {
        key: i === 0 ? 'heap.order.root' : 'heap.order.next',
        params: { index: i, value: item.value },
      },
      annotations: pair({ ...visited, [i]: 'active' }, i === 0 ? undefined : i),
      vars: { i },
    });
    visited[i] = 'visited';
  });
  t.step({ caption: { key: 'heap.order.done' }, annotations: { allItems: 'visited' } });
}

/** Where index `index`'s children and parent are, by formula. */
export function family(t: HeapTracer, index: number): void {
  const n = t.model.items.length;
  if (index < 0 || index >= n) {
    t.fail(
      'heap.no-index',
      { key: 'heap.no-index', params: { index, size: n } },
      { annotations: { container: 'error' } },
    );
    return;
  }
  const value = valueAt(t, index);
  const kids = [leftIndex(index), rightIndex(index)].filter((k) => k < n);
  const kidStates = Object.fromEntries(kids.map((k) => [k, 'visited' as const]));
  t.step({
    caption: {
      key:
        kids.length === 2
          ? 'heap.family.children'
          : kids.length === 1
            ? 'heap.family.child'
            : 'heap.family.leaf',
      params: {
        index,
        value,
        left: leftIndex(index),
        right: rightIndex(index),
        children: kids.map((k) => valueAt(t, k)).join(' and '),
      },
    },
    annotations: {
      highlight: { ...kidStates, [index]: 'active' },
      edges: Object.fromEntries(kids.map((k) => [k, 'active'])),
    },
    vars: { i: index },
  });
  if (index === 0) {
    t.step({
      caption: { key: 'heap.family.root', params: { value } },
      annotations: pair({ 0: 'active' }),
    });
    return;
  }
  const p = parentIndex(index);
  t.step({
    caption: { key: 'heap.family.parent', params: { index, parent: p, value: valueAt(t, p) } },
    annotations: pair({ [index]: 'active', [p]: 'visited' }, index),
    vars: { i: index, parent: p },
  });
}

/** Adds `value` at the end of the array (the next spot in the tree), then sifts it up: O(log n). */
export function insert(t: HeapTracer, value: string): void {
  const n = t.model.items.length;
  if (n >= maxItems) {
    t.fail(
      'heap.full',
      { key: 'heap.full', params: { value, limit: maxItems } },
      { annotations: { container: 'error' } },
    );
    return;
  }
  t.update((heap) => ({
    ...heap,
    items: [...heap.items, { id: heapItemId(heap.nextId), value }],
    nextId: heap.nextId + 1,
  }));
  t.count('writes');
  t.step({
    line: 'ins-append',
    caption: {
      key: n === 0 ? 'heap.insert.first' : 'heap.insert.append',
      params: { value, index: n },
    },
    annotations: pair({ [n]: 'new' }, n === 0 ? undefined : n, 'new'),
    vars: { i: n },
  });
  if (n > 0) siftUp(t, n);
}

/** Takes the root out, moves the last item up to fill it, then sifts that down: O(log n). */
export function extract(t: HeapTracer): string | undefined {
  const w = words(t.model.kind);
  const n = t.model.items.length;
  if (n === 0) {
    t.fail(
      'heap.empty',
      { key: 'heap.extract.empty', params: w },
      { line: 'ext-empty', annotations: { container: 'error' } },
    );
    return undefined;
  }
  const top = valueAt(t, 0);
  t.count('reads');
  t.step({
    line: 'ext-root',
    caption: { key: 'heap.extract.root', params: { value: top, ...w } },
    annotations: pair({ 0: 'found' }),
  });
  if (n === 1) {
    t.update((heap) => ({ ...heap, items: [] }));
    t.count('writes');
    t.step({ line: 'ext-move', caption: { key: 'heap.extract.only', params: { value: top } } });
    return top;
  }
  const last = valueAt(t, n - 1);
  t.update((heap) => ({ ...heap, items: [heap.items[n - 1]!, ...heap.items.slice(1, n - 1)] }));
  t.count('writes');
  t.step({
    line: 'ext-move',
    caption: { key: 'heap.extract.move', params: { value: top, last } },
    annotations: pair({ 0: 'active' }),
  });
  siftDown(t, 0);
  return top;
}

/** The root: the smallest (or largest) item, without removing it. O(1). */
export function peek(t: HeapTracer): string | undefined {
  const w = words(t.model.kind);
  if (t.model.items.length === 0) {
    t.step({ line: 'peek-empty', caption: { key: 'heap.peek.empty', params: w } });
    return undefined;
  }
  t.count('reads');
  t.step({
    line: 'peek-read',
    caption: { key: 'heap.peek', params: { value: valueAt(t, 0), ...w } },
    annotations: pair({ 0: 'found' }),
  });
  return valueAt(t, 0);
}

/**
 * Builds a heap in place, bottom up: leaves are heaps already, so sift down each parent from the
 * last one back to the root. O(n), cheaper than n inserts.
 */
export function build(t: HeapTracer): void {
  const n = t.model.items.length;
  const w = words(t.model.kind);
  const lastParent = parentIndex(n - 1);
  t.step({
    line: 'build-start',
    caption:
      n < 2
        ? { key: 'heap.build.small', params: w }
        : { key: 'heap.build.start', params: { first: lastParent + 1, ...w } },
    annotations: {
      highlight: Object.fromEntries(
        Array.from({ length: n }, (_, i) => [i, i > lastParent ? 'visited' : 'default']),
      ),
    },
  });
  if (n < 2) return;
  for (let i = lastParent; i >= 0; i--) {
    t.step({
      line: 'build-node',
      caption: { key: 'heap.build.node', params: { index: i, value: valueAt(t, i) } },
      annotations: pair({ [i]: 'active' }),
      vars: { i },
    });
    siftDown(t, i);
  }
  t.step({
    caption: { key: 'heap.build.done', params: { ...w, value: valueAt(t, 0) } },
    annotations: pair({ 0: 'found' }),
  });
}

export type HeapOperation =
  | { type: 'order' }
  | { type: 'family'; index: number }
  | { type: 'insert'; value: string }
  | { type: 'extract' }
  | { type: 'peek' }
  /** Builds a heap from the current items, or from `values` (of `kind`) when given. */
  | { type: 'build'; values?: readonly string[]; kind?: HeapKind };

/** Runs one operation on `model`: the trace to play, and the heap to continue from. */
export function traceHeap(
  model: HeapModel,
  operation: HeapOperation,
): { trace: Trace<string | undefined>; model: HeapModel } {
  const start =
    operation.type === 'build' && operation.values
      ? createHeap(operation.values, { kind: operation.kind ?? model.kind })
      : operation.type === 'build' && operation.kind
        ? { ...model, kind: operation.kind }
        : model;
  return runTrace(
    {
      operation: `heap.${operation.type}`,
      model: start,
      toScene: heapToScene,
      describe: describeHeap,
    },
    (t): string | undefined => {
      switch (operation.type) {
        case 'order':
          order(t);
          return undefined;
        case 'family':
          family(t, operation.index);
          return undefined;
        case 'insert':
          insert(t, operation.value);
          return undefined;
        case 'extract':
          return extract(t);
        case 'peek':
          return peek(t);
        case 'build':
          build(t);
          return undefined;
      }
    },
  );
}
