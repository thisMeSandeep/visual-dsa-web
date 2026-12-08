/**
 * Top K elements (docs/patterns.md PT-9), on the heap's own model. A min-heap that never holds
 * more than k items keeps the best k seen so far: its root is the smallest of them, so it's the
 * one a new item has to beat. Each item costs at most O(log k), so O(n log k) in all, instead of
 * sorting everything in O(n log n).
 *
 * - k largest: look at each number; while the heap has room it goes in, then it goes in only if
 *   it beats the root, which leaves. The k-th largest is the root at the end.
 * - k most frequent: count each number first (a table beside the tree), then the same heap of k,
 *   ordered by count. A node shows its number, with its count as a second line.
 * - merge k sorted lists: a heap of each list's next item. The root is the smallest left
 *   anywhere; it goes to the output, and the next item from its list takes its place.
 *
 * The heap is drawn as the tree, with its array as a row under it ("heap"), then the input
 * (or the lists and the output). Room is kept for the whole heap and every row from the first
 * step, so nothing moves as they fill. Sifting is one step per swap: the Heap topic teaches it
 * in detail, so here it's quick.
 *
 * Code line ids (top-k-elements sample): k-init, k-push, k-compare, k-replace, k-done, k-kth
 * (k largest, k-th largest); f-init, f-count, f-heap, f-push, f-compare, f-replace, f-done
 * (k most frequent); m-init, m-push, m-take, m-next, m-pop, m-done (merge). Sift steps show the
 * line that caused them (the push or the replace). Caption keys: the `topk.*` keys in
 * content/captions.ts.
 */
import { config } from '@/config';

import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Scene, SceneElement, Trace } from '../../core/types';
import {
  betterChild,
  createHeap,
  heapItemId,
  itemAbove,
  parentIndex,
  rankOf,
  swapped,
  type HeapItem,
  type HeapModel,
} from './model';
import { heapToScene, type HeapAnnotations } from './to-scene';

const { maxItems } = config.engine;
const { maxLists } = config.patterns.topK;

export type TopKMode = 'largest' | 'kth' | 'frequent';

/** One number and how many times it has been seen so far. */
export type CountEntry = Readonly<{ value: string; count: number }>;

export type TopKModel = Readonly<{
  /** The numbers to look through, in order. */
  input: readonly string[];
  k: number;
  /** The problem last run: the sandbox's k slider runs it again. */
  mode: TopKMode;
  /** The min-heap of the best k so far. */
  heap: HeapModel;
  /** How many of the numbers have been looked at. */
  scanned: number;
  /** k most frequent: each number's count, in the order first seen. */
  counts: readonly CountEntry[];
  /** k most frequent: how many counts have been offered to the heap. */
  ranked: number;
}>;

export type MergeListsModel = Readonly<{
  /** The sorted lists, each drawn as a row. */
  lists: readonly (readonly string[])[];
  heap: HeapModel;
  /** How many of each list's items have gone into the heap. */
  pushed: readonly number[];
  /** How many of each list's items have reached the output. */
  merged: readonly number[];
  output: readonly string[];
}>;

/** Per-step highlights: the heap's, plus what the rows under it show. */
export type TopKLook = HeapAnnotations & {
  /** The number being looked at, by index. */
  current?: number;
  /** k most frequent: the count being looked at, and its state. */
  entry?: Readonly<{ value: string; state: ElementState }>;
  /** Merge: the output's newest item has just arrived. */
  taken?: boolean;
  /** The answer is in: the heap (or the output) is marked found. */
  done?: boolean;
};

export const HEAP_ROW = 'heap';
export const INPUT_ROW = 'numbers';
export const OUTPUT_ROW = 'output';
const COUNT_COLUMN = 'count';
/** What the tree shows while the heap is empty. */
const EMPTY_TEXT = 'empty heap';

/** A list's name on its row and on its items in the heap: L1, L2, … */
export const listLabel = (list: number) => `L${list + 1}`;
const countText = (count: number) => `×${count}`;

/** 1st, 2nd, 3rd, then th: right for every k up to config.engine.maxItems. */
const ORDINALS = ['1st', '2nd', '3rd'];
const ordinal = (k: number) => ORDINALS[k - 1] ?? `${k}th`;

function checkNumbers(values: readonly string[]): void {
  const bad = values.find((value) => !Number.isFinite(Number(value)));
  if (bad !== undefined) throw new RangeError(`Top k looks at numbers, got "${bad}"`);
}

/** Numbers to look through for the best `k`, with an empty heap. */
export function createTopK(
  values: readonly string[] = [],
  k: number = config.patterns.topK.defaultK,
  mode: TopKMode = 'largest',
): TopKModel {
  if (values.length > maxItems) {
    throw new RangeError(`Top k here looks at most ${maxItems} numbers, got ${values.length}`);
  }
  checkNumbers(values);
  if (!Number.isInteger(k) || k < 1 || k > maxItems) {
    throw new RangeError(`k must be a whole number from 1 to ${maxItems}, got ${k}`);
  }
  return {
    input: values,
    k,
    mode,
    heap: createHeap([], { kind: 'min' }),
    scanned: 0,
    counts: [],
    ranked: 0,
  };
}

/** Sorted lists to merge, with an empty heap. */
export function createMergeLists(lists: readonly (readonly string[])[] = []): MergeListsModel {
  if (lists.length > maxLists) {
    throw new RangeError(`Merge here takes at most ${maxLists} lists, got ${lists.length}`);
  }
  const total = lists.reduce((sum, list) => sum + list.length, 0);
  if (total > maxItems) {
    throw new RangeError(`The lists here hold at most ${maxItems} items in all, got ${total}`);
  }
  lists.forEach((list, l) => {
    checkNumbers(list);
    if (list.some((value, j) => j > 0 && Number(value) < Number(list[j - 1]))) {
      throw new RangeError(`List ${listLabel(l)} must be sorted, smallest first`);
    }
  });
  return {
    lists,
    heap: createHeap([], { kind: 'min' }),
    pushed: lists.map(() => 0),
    merged: lists.map(() => 0),
    output: [],
  };
}

/* Scenes ---------------------------------------------------------------------------------------- */

type Cell = Extract<SceneElement, { kind: 'cell' }>;

const rowCell = (id: string, value: string, state: ElementState, row: string, index: number) =>
  ({ kind: 'cell', id, value, state, slot: { type: 'row', row, index } }) satisfies Cell;

/** A complete tree of `size` nodes: how many to keep room for (the heap never holds more). */
const heapRoom = (size: number) => ({ treeRoom: Math.max(size, 1) });

/**
 * The heap as a tree with its array under it, then the numbers. For k most frequent, the counts
 * as a table beside them, a row per number.
 */
export function topKToScene(model: TopKModel, look: TopKLook = {}): Scene {
  const base = heapToScene(model.heap, look, { row: HEAP_ROW, indexed: false });
  const frequent = model.mode === 'frequent';
  const inputCells = model.input.map((value, i) =>
    rowCell(
      `input-${i}`,
      value,
      i === look.current ? 'active' : i < model.scanned ? 'visited' : 'default',
      INPUT_ROW,
      i,
    ),
  );
  const kept = new Set(model.heap.items.map((item) => item.value));
  const countCells = model.counts.map((entry, i) =>
    rowCell(
      `count-${entry.value}`,
      String(entry.count),
      look.entry?.value === entry.value
        ? look.entry.state
        : look.done && kept.has(entry.value)
          ? 'found'
          : i < model.ranked
            ? 'visited'
            : 'default',
      entry.value,
      0,
    ),
  );
  const distinct = new Set(model.input).size;
  // The heap never holds more than k, nor more than there are to choose from.
  const most = Math.min(model.k, frequent ? distinct : model.input.length);
  return {
    ...base,
    elements: [...base.elements, ...inputCells, ...countCells],
    meta: {
      ...base.meta,
      emptyText: EMPTY_TEXT,
      rows: `${HEAP_ROW}|${INPUT_ROW}`,
      rowRoom: Math.max(model.input.length, most),
      ...heapRoom(most),
      k: model.k,
      ...(look.current === undefined ? {} : { current: model.input[look.current] ?? '' }),
      ...(frequent
        ? {
            table: model.counts.map((entry) => entry.value).join('|'),
            columns: COUNT_COLUMN,
            tableRoom: distinct,
            tableSide: 'right',
            counts: model.counts
              .map((entry) => `${entry.value} ${countText(entry.count)}`)
              .join(', '),
          }
        : {}),
    },
  };
}

/** The heap of each list's next item, then a row per list and the merged output. */
export function mergeListsToScene(model: MergeListsModel, look: TopKLook = {}): Scene {
  const base = heapToScene(model.heap, look, { row: HEAP_ROW, indexed: false });
  const labels = model.lists.map((_, l) => listLabel(l));
  const listCells = model.lists.flatMap((list, l) =>
    list.map((value, j) =>
      rowCell(
        `list-${l}-${j}`,
        value,
        j < (model.merged[l] ?? 0) ? 'dimmed' : j < (model.pushed[l] ?? 0) ? 'visited' : 'default',
        labels[l]!,
        j,
      ),
    ),
  );
  const last = model.output.length - 1;
  const outputCells = model.output.map((value, i) =>
    rowCell(
      `out-${i}`,
      value,
      look.done ? 'found' : look.taken && i === last ? 'new' : 'default',
      OUTPUT_ROW,
      i,
    ),
  );
  const total = model.lists.reduce((sum, list) => sum + list.length, 0);
  const filled = model.lists.filter((list) => list.length > 0).length;
  return {
    ...base,
    elements: [...base.elements, ...listCells, ...outputCells],
    meta: {
      ...base.meta,
      emptyText: EMPTY_TEXT,
      rows: [HEAP_ROW, ...labels, OUTPUT_ROW].join('|'),
      rowRoom: total,
      ...heapRoom(filled),
      lists: model.lists.length,
      merged: model.output.length,
      output: model.output.join(', '),
    },
  };
}

/**
 * Screen-reader summary of a top k or merge scene (F-1105), e.g. "Min-heap of 3, k = 3: 5, 8, 9.
 * Root 5. Looking at 7." or "… Counts: 4 ×4, 1 ×3." or "… Merged: 1, 2, 3."
 */
export function describeTopK(scene: Scene): string {
  const meta = scene.meta ?? {};
  const heap = scene.elements
    .filter((e): e is Cell => e.kind === 'cell' && e.slot.type === 'row' && e.slot.row === HEAP_ROW)
    .map((cell) => (cell.detail === undefined ? cell.value : `${cell.value} ${cell.detail}`));
  const size = heap.length;
  const of = meta.k === undefined ? '' : `, k = ${meta.k}`;
  const parts = [
    size === 0
      ? `Empty min-heap${of}.`
      : `Min-heap of ${size}${of}: ${heap.join(', ')}. Root ${meta.top}.`,
  ];
  if (meta.current !== undefined) parts.push(`Looking at ${meta.current}.`);
  if (meta.counts) parts.push(`Counts: ${meta.counts}.`);
  if (meta.output) parts.push(`Merged: ${meta.output}.`);
  return parts.join(' ');
}

/* Sifting --------------------------------------------------------------------------------------- */

type WithHeap = { heap: HeapModel };
type KTracer<Model extends WithHeap> = Tracer<Model, TopKLook>;

/** A new item, before the heap gives it an id (unless it brings its own). */
type NewItem = Omit<HeapItem, 'id'> & { id?: string };

const withHeap = <Model extends WithHeap>(model: Model, heap: HeapModel): Model => ({
  ...model,
  heap,
});

/** A caption for one swap: by value, or by count when the heap ranks by count. */
function swapCaption(direction: 'up' | 'down', item: HeapItem, other: HeapItem) {
  const byCount = item.rank !== undefined;
  return {
    key: `topk.${direction}${byCount ? '.count' : ''}`,
    params: {
      value: item.value,
      other: other.value,
      ...(byCount ? { count: rankOf(item), otherCount: rankOf(other) } : {}),
    },
  };
}

/** Moves the item at `start` up while it's smaller than its parent, a step per swap. */
function siftUp<Model extends WithHeap>(
  t: KTracer<Model>,
  start: number,
  line: string,
  look: TopKLook,
): void {
  for (let i = start; i > 0;) {
    const p = parentIndex(i);
    const item = t.model.heap.items[i]!;
    const parent = t.model.heap.items[p]!;
    t.count('comparisons');
    t.count('reads', 2);
    if (!itemAbove('min', item, parent)) return;
    t.update((model) => withHeap(model, swapped(model.heap, i, p)));
    t.count('swaps');
    t.count('writes', 2);
    t.step({
      line,
      caption: swapCaption('up', item, parent),
      annotations: {
        ...look,
        highlight: { [p]: 'swapping', [i]: 'swapping' },
        edges: { [i]: 'active' },
      },
    });
    i = p;
  }
}

/** Moves the root down while a child is smaller, a step per swap. */
function siftDown<Model extends WithHeap>(t: KTracer<Model>, line: string, look: TopKLook): void {
  for (let i = 0; ;) {
    const child = betterChild(t.model.heap, i);
    if (child === undefined) return;
    const item = t.model.heap.items[i]!;
    const kid = t.model.heap.items[child]!;
    t.count('comparisons');
    t.count('reads', 2);
    if (!itemAbove('min', kid, item)) return;
    t.update((model) => withHeap(model, swapped(model.heap, i, child)));
    t.count('swaps');
    t.count('writes', 2);
    t.step({
      line,
      caption: swapCaption('down', item, kid),
      annotations: {
        ...look,
        highlight: { [i]: 'swapping', [child]: 'swapping' },
        edges: { [child]: 'active' },
      },
    });
    i = child;
  }
}

/** Adds an item at the end of the heap's array, says so, then sifts it up. */
function push<Model extends WithHeap>(
  t: KTracer<Model>,
  item: NewItem,
  line: string,
  look: TopKLook,
  caption: { key: string; params: Record<string, string | number> },
): void {
  const n = t.model.heap.items.length;
  t.update((model) =>
    withHeap(model, {
      ...model.heap,
      items: [...model.heap.items, { ...item, id: item.id ?? heapItemId(model.heap.nextId) }],
      nextId: model.heap.nextId + 1,
    }),
  );
  t.count('writes');
  t.step({
    line,
    caption,
    annotations: {
      ...look,
      highlight: { [n]: 'new' },
      ...(n > 0 ? { edges: { [n]: 'new' } } : {}),
    },
  });
  siftUp(t, n, line, look);
}

/** Puts a new item in the root's place (the root leaves), says so, then sifts it down. */
function replaceRoot<Model extends WithHeap>(
  t: KTracer<Model>,
  item: NewItem,
  line: string,
  look: TopKLook,
  caption: { key: string; params: Record<string, string | number> },
): void {
  t.update((model) =>
    withHeap(model, {
      ...model.heap,
      items: [
        { ...item, id: item.id ?? heapItemId(model.heap.nextId) },
        ...model.heap.items.slice(1),
      ],
      nextId: model.heap.nextId + 1,
    }),
  );
  t.count('writes');
  t.step({ line, caption, annotations: { ...look, highlight: { 0: 'new' } } });
  siftDown(t, line, look);
}

/** The heap's values, largest first, for a caption. */
const keptValues = (heap: HeapModel) =>
  [...heap.items]
    .sort((a, b) => rankOf(b) - rankOf(a))
    .map((item) => item.value)
    .join(', ');

/* The problems ---------------------------------------------------------------------------------- */

/**
 * The k largest numbers: each one goes into the heap while it has room, and after that only if
 * it beats the root. With `kth`, the answer is the root: the smallest of the k largest.
 */
export function kLargest(t: KTracer<TopKModel>, kth: boolean): string | undefined {
  const { input, k } = t.model;
  const n = input.length;
  if (n === 0) {
    t.step({ caption: { key: 'topk.empty' } });
    return undefined;
  }
  t.step({
    line: 'k-init',
    caption: { key: kth ? 'topk.kth.start' : 'topk.largest.start', params: { k, nth: ordinal(k) } },
  });
  input.forEach((value, i) => {
    const look = { current: i };
    const size = t.model.heap.items.length;
    if (size < k) {
      push(t, { value }, 'k-push', look, {
        key: size === 0 ? 'topk.push.first' : 'topk.push',
        params: { value, size, k },
      });
    } else {
      const root = t.model.heap.items[0]!;
      t.count('comparisons');
      t.count('reads');
      if (Number(value) > rankOf(root)) {
        t.step({
          line: 'k-compare',
          caption: { key: 'topk.beats', params: { value, root: root.value, k } },
          annotations: { ...look, highlight: { 0: 'active' } },
        });
        replaceRoot(t, { value }, 'k-replace', look, {
          key: 'topk.replace',
          params: { value, root: root.value },
        });
      } else {
        t.step({
          line: 'k-compare',
          caption: { key: 'topk.skip', params: { value, root: root.value, k } },
          annotations: { ...look, highlight: { 0: 'visited' } },
        });
      }
    }
    t.update((model) => ({ ...model, scanned: i + 1 }));
  });

  const { heap } = t.model;
  const size = heap.items.length;
  if (kth) {
    if (size < k) {
      t.step({
        caption: { key: 'topk.kth.none', params: { n, nth: ordinal(k) } },
        annotations: { allItems: 'visited' },
      });
      return undefined;
    }
    const root = heap.items[0]!.value;
    t.step({
      line: 'k-kth',
      caption: { key: 'topk.kth.done', params: { value: root, nth: ordinal(k), k } },
      annotations: { highlight: { 0: 'found' }, allItems: 'visited' },
    });
    return root;
  }
  t.step({
    line: 'k-done',
    caption:
      size < k
        ? { key: 'topk.largest.few', params: { n, k } }
        : { key: 'topk.largest.done', params: { k, values: keptValues(heap) } },
    annotations: { allItems: 'found', done: true },
  });
  return keptValues(heap);
}

/**
 * The k most frequent numbers: count each one (a pass over the numbers), then keep the k with
 * the highest counts in a min-heap ordered by count.
 */
export function kFrequent(t: KTracer<TopKModel>): string | undefined {
  const { input, k } = t.model;
  if (input.length === 0) {
    t.step({ caption: { key: 'topk.empty' } });
    return undefined;
  }
  t.step({ line: 'f-init', caption: { key: 'topk.freq.start', params: { k } } });
  input.forEach((value, i) => {
    const seen = t.model.counts.find((entry) => entry.value === value);
    t.update((model) => ({
      ...model,
      counts: seen
        ? model.counts.map((entry) =>
            entry.value === value ? { value, count: entry.count + 1 } : entry,
          )
        : [...model.counts, { value, count: 1 }],
    }));
    t.count('reads');
    t.count('writes');
    t.step({
      line: 'f-count',
      caption: seen
        ? { key: 'topk.freq.again', params: { value, count: seen.count + 1 } }
        : { key: 'topk.freq.new', params: { value } },
      annotations: { current: i, entry: { value, state: seen ? 'active' : 'new' } },
    });
    t.update((model) => ({ ...model, scanned: i + 1 }));
  });

  const { counts } = t.model;
  t.step({
    line: 'f-heap',
    caption: { key: 'topk.freq.heap', params: { k, distinct: counts.length } },
  });
  counts.forEach(({ value, count }, j) => {
    const look: TopKLook = { entry: { value, state: 'active' } };
    const item = { value, rank: count, detail: countText(count) };
    const size = t.model.heap.items.length;
    if (size < k) {
      push(t, item, 'f-push', look, {
        key: 'topk.freq.push',
        params: { value, count, size, k },
      });
    } else {
      const root = t.model.heap.items[0]!;
      t.count('comparisons');
      t.count('reads');
      const params = { value, count, root: root.value, rootCount: rankOf(root), k };
      if (count > rankOf(root)) {
        t.step({
          line: 'f-compare',
          caption: { key: 'topk.freq.beats', params },
          annotations: { ...look, highlight: { 0: 'active' } },
        });
        replaceRoot(t, item, 'f-replace', look, {
          key: 'topk.freq.replace',
          params: { value, root: root.value },
        });
      } else {
        t.step({
          line: 'f-compare',
          caption: { key: 'topk.freq.skip', params },
          annotations: { ...look, highlight: { 0: 'visited' } },
        });
      }
    }
    t.update((model) => ({ ...model, ranked: j + 1 }));
  });

  const { heap } = t.model;
  const values = keptValues(heap);
  t.step({
    line: 'f-done',
    caption:
      counts.length <= k
        ? { key: 'topk.freq.few', params: { distinct: counts.length, k, values } }
        : { key: 'topk.freq.done', params: { k, values } },
    annotations: { allItems: 'found', done: true },
  });
  return values;
}

/** Which list a merge item came from: its id is `merge-<list>-<index>`. */
const mergeId = (list: number, index: number) => `merge-${list}-${index}`;
const listOf = (item: HeapItem) => Number(item.id.split('-')[1]);

/**
 * Merges sorted lists: a heap of each list's first item, then, again and again, the root to the
 * output and the next item from its list in the root's place.
 */
export function mergeLists(t: KTracer<MergeListsModel>): string | undefined {
  const { lists } = t.model;
  const total = lists.reduce((sum, list) => sum + list.length, 0);
  if (total === 0) {
    t.step({ caption: { key: 'topk.merge.empty' } });
    return undefined;
  }
  t.step({ line: 'm-init', caption: { key: 'topk.merge.start', params: { k: lists.length } } });
  const bump = (counts: readonly number[], list: number) =>
    counts.map((count, l) => (l === list ? count + 1 : count));
  lists.forEach((list, l) => {
    const first = list[0];
    if (first === undefined) {
      t.step({
        line: 'm-push',
        caption: { key: 'topk.merge.no-first', params: { list: listLabel(l) } },
      });
      return;
    }
    push(
      t,
      { id: mergeId(l, 0), value: first, detail: listLabel(l) },
      'm-push',
      {},
      {
        key: 'topk.merge.push',
        params: { value: first, list: listLabel(l) },
      },
    );
    t.update((model) => ({ ...model, pushed: bump(model.pushed, l) }));
  });

  while (t.model.heap.items.length > 0) {
    const root = t.model.heap.items[0]!;
    const l = listOf(root);
    t.update((model) => ({
      ...model,
      output: [...model.output, root.value],
      merged: bump(model.merged, l),
    }));
    t.count('reads');
    t.count('writes');
    t.step({
      line: 'm-take',
      caption: { key: 'topk.merge.take', params: { value: root.value, list: listLabel(l) } },
      annotations: { highlight: { 0: 'found' }, taken: true },
    });
    const j = t.model.pushed[l]!;
    const next = lists[l]![j];
    if (next !== undefined) {
      replaceRoot(
        t,
        { id: mergeId(l, j), value: next, detail: listLabel(l) },
        'm-next',
        {},
        {
          key: 'topk.merge.next',
          params: { value: next, list: listLabel(l) },
        },
      );
      t.update((model) => ({ ...model, pushed: bump(model.pushed, l) }));
      continue;
    }
    const n = t.model.heap.items.length;
    if (n === 1) {
      t.update((model) => withHeap(model, { ...model.heap, items: [] }));
      t.count('writes');
      t.step({
        line: 'm-pop',
        caption: { key: 'topk.merge.last', params: { list: listLabel(l) } },
      });
      continue;
    }
    const last = t.model.heap.items[n - 1]!;
    t.update((model) =>
      withHeap(model, {
        ...model.heap,
        items: [last, ...model.heap.items.slice(1, n - 1)],
      }),
    );
    t.count('writes');
    t.step({
      line: 'm-pop',
      caption: { key: 'topk.merge.used-up', params: { list: listLabel(l), value: last.value } },
      annotations: { highlight: { 0: 'active' } },
    });
    siftDown(t, 'm-pop', {});
  }
  t.step({
    line: 'm-done',
    caption: { key: 'topk.merge.done', params: { n: total, k: lists.length } },
    annotations: { done: true },
  });
  return t.model.output.join(', ');
}

/* Running them ---------------------------------------------------------------------------------- */

/** Runs a top k problem on `model`'s numbers and k, from an empty heap. */
export function traceTopK(
  model: TopKModel,
  mode: TopKMode,
): { trace: Trace<unknown>; model: TopKModel } {
  const start = createTopK(model.input, model.k, mode);
  return runTrace(
    {
      operation: `top-k.${mode}`,
      model: start,
      toScene: topKToScene,
      describe: describeTopK,
    },
    (t): unknown => (mode === 'frequent' ? kFrequent(t) : kLargest(t, mode === 'kth')),
  );
}

/** Merges `model`'s lists, from an empty heap. */
export function traceMergeLists(model: MergeListsModel): {
  trace: Trace<unknown>;
  model: MergeListsModel;
} {
  return runTrace(
    {
      operation: 'merge-k-lists.merge',
      model: createMergeLists(model.lists),
      toScene: mergeListsToScene,
      describe: describeTopK,
    },
    (t): unknown => mergeLists(t),
  );
}
