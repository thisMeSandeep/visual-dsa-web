/**
 * Modified binary search (docs/patterns.md PT-8): binary search on things that aren't a plain
 * sorted array. Each check still throws half the range away, so it's O(log n). Drawn like Binary
 * Search (searchAnnotations: mid above, low and high below, the thrown-away half faded).
 *
 * - search a rotated sorted array: one half of low…high is always sorted; check whether the
 *   target lies inside that half (a row under the array shows which half is sorted),
 * - find a peak: compare mid with the item after it and walk uphill,
 * - search on the answer: the array holds the candidate answers (ship capacities from the
 *   heaviest weight to all of them at once). Each check loads the weights day by day (a table
 *   beside the array) and marks the capacity as working or not in a row under it, so the yes/no
 *   boundary binary search finds is on screen.
 *
 * Code line ids (modified-binary-search sample): rot-init, rot-mid, rot-found, rot-left-sorted,
 * rot-left-in, rot-left-out, rot-right-sorted, rot-right-in, rot-right-out, rot-not-found
 * (rotatedSearch, whichHalf); peak-init, peak-mid, peak-right, peak-left, peak-done (findPeak);
 * cap-init, cap-mid, cap-check, cap-works, cap-fails, cap-done (shipCapacity).
 * Caption keys: the `mbs.*` keys in content/captions.ts, and `binary-search.mid` and
 * `binary-search.found`, which they share with Binary Search.
 */
import { config } from '@/config';

import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Scene, Trace } from '../../core/types';
import {
  arrayToScene,
  createArray,
  type ArrayModel,
  type ArrayRow,
  type ArrayTable,
} from '../../structures/array';
import { createSortedArray, describeSearch, searchAnnotations } from '../searching';

/** The numbers as they would be sorted (each once), then rotated left by `rotation` places. */
export function createRotatedArray(values: readonly string[] = [], rotation = 0): ArrayModel {
  const sorted = [...new Set(values.map(Number))].sort((a, b) => a - b).map(String);
  const shift = sorted.length === 0 ? 0 : rotation % sorted.length;
  return createSortedArray([...sorted.slice(shift), ...sorted.slice(0, shift)]);
}

/** The numbers as given, for finding a peak. */
export const createPeakArray = (values: readonly string[] = []): ArrayModel =>
  createSortedArray(values);

/**
 * Ship within d days: the weights in order, the days allowed, and the candidate capacities, from
 * the heaviest weight (anything less can't carry it) to the total (everything in one day). When
 * there are more candidates than fit on screen, `candidates` is empty and `tooMany` says so.
 */
export type ShipModel = {
  weights: readonly number[];
  days: number;
  /** The smallest candidate: the heaviest weight. */
  from: number;
  candidates: ArrayModel;
  tooMany?: { from: number; to: number };
};

export function createShip(weights: readonly number[] = [], days = 1): ShipModel {
  const from = Math.max(0, ...weights);
  const to = weights.reduce((sum, weight) => sum + weight, 0);
  const count = weights.length === 0 ? 0 : to - from + 1;
  if (count > config.engine.maxItems) {
    return { weights, days, from, candidates: createArray([], 1), tooMany: { from, to } };
  }
  const capacities = Array.from({ length: count }, (_, k) => String(from + k));
  return { weights, days, from, candidates: createArray(capacities, Math.max(count, 1)) };
}

/** Where a search is up to, plus what this pattern draws on top. */
type Look = {
  low: number;
  high: number;
  mid?: number;
  found?: boolean;
  /** The sorted half of a rotated array, as indices from…to. */
  sorted?: readonly [number, number];
  /** Extra pointers above the row, e.g. mid+1. */
  extra?: { label: string; index: number }[];
  /** The peak, once low and high meet. */
  result?: number;
};

const range = (low: number, high: number) => Math.max(0, high - low + 1);

/** A rotated or peak array scene: Binary Search's look, the sorted-half row, the range meta. */
function lookScene(model: ArrayModel, look?: Look): Scene {
  if (!look) return arrayToScene(model, { laneBelow: true, meta: { range: model.size } });
  const base = searchAnnotations(model, {
    low: look.low,
    high: look.high,
    ...(look.mid === undefined ? {} : { mid: look.mid }),
    ...(look.found ? { found: true } : {}),
    ...(look.result === undefined ? {} : { result: look.result }),
  });
  const rows: ArrayRow[] = [];
  if (look.sorted) {
    const [from, to] = look.sorted;
    rows.push({
      label: 'sorted half',
      cells: Array.from({ length: to - from + 1 }, (_, k) => {
        const item = model.slots[from + k]!;
        return { id: `sorted-${item.id}`, value: item.value, at: from + k };
      }),
    });
  }
  return arrayToScene(model, {
    ...base,
    pointers: [...base.pointers, ...(look.extra ?? [])],
    ...(look.sorted ? { rows, rowRoom: model.size } : {}),
    meta: { range: range(look.low, look.high), low: look.low, high: look.high },
  });
}

type ArrayTracer = Tracer<ArrayModel, Look>;

const numbersOf = (model: ArrayModel) =>
  model.slots.slice(0, model.size).map((item) => Number(item!.value));

/**
 * Searches a rotated sorted array for `target`. `halfOnly` stops after showing which half of the
 * whole array is sorted (the lesson's "which half is sorted?").
 */
export function rotatedSearch(t: ArrayTracer, target: number, halfOnly = false): number {
  const a = numbersOf(t.model);
  let low = 0;
  let high = a.length - 1;
  let checks = 0;
  if (a.length === 0) {
    t.step({ caption: { key: 'mbs.empty' }, annotations: { low, high } });
    return -1;
  }
  t.step({
    line: 'rot-init',
    caption: halfOnly
      ? { key: 'mbs.rot.half-start' }
      : { key: 'mbs.rot.start', params: { target } },
    vars: { low, high },
    annotations: { low, high },
  });
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    checks++;
    t.count('reads');
    t.count('comparisons');
    t.step({
      line: 'rot-mid',
      caption: {
        key: 'binary-search.mid',
        params: { low, high, mid, item: a[mid]! },
      },
      vars: { low, mid, high },
      annotations: { low, high, mid },
    });
    if (!halfOnly && a[mid] === target) {
      t.step({
        line: 'rot-found',
        caption: { key: 'binary-search.found', params: { value: target, mid, checks } },
        vars: { low, mid, high },
        annotations: { low, high, mid, found: true },
      });
      return mid;
    }
    const leftSorted = a[low]! <= a[mid]!;
    const sorted: [number, number] = leftSorted ? [low, mid] : [mid, high];
    t.count('comparisons');
    t.step({
      line: leftSorted ? 'rot-left-sorted' : 'rot-right-sorted',
      caption: {
        key: leftSorted ? 'mbs.rot.left-sorted' : 'mbs.rot.right-sorted',
        params: { low: a[low]!, mid: a[mid]!, high: a[high]! },
      },
      vars: { low, mid, high },
      annotations: { low, high, mid, sorted },
    });
    if (halfOnly) return -1;
    const [from, to] = [a[sorted[0]]!, a[sorted[1]]!];
    // Inside the sorted half (mid itself is already ruled out)?
    const inside = leftSorted ? from <= target && target < to : from < target && target <= to;
    t.count('comparisons');
    const goLeft = leftSorted === inside;
    if (goLeft) high = mid - 1;
    else low = mid + 1;
    t.step({
      line: leftSorted
        ? inside
          ? 'rot-left-in'
          : 'rot-left-out'
        : inside
          ? 'rot-right-in'
          : 'rot-right-out',
      caption: {
        key: inside ? 'mbs.rot.inside' : 'mbs.rot.outside',
        params: { target, from, to, side: goLeft ? 'left' : 'right' },
      },
      vars: { low, mid, high },
      annotations: { low, high, sorted },
    });
  }
  t.step({
    line: 'rot-not-found',
    caption: { key: 'mbs.rot.not-found', params: { target, checks } },
    vars: { low, high },
    annotations: { low, high },
  });
  return -1;
}

/** An index whose item is no smaller than its neighbours, by walking uphill from mid. */
export function findPeak(t: ArrayTracer): number {
  const a = numbersOf(t.model);
  let low = 0;
  let high = a.length - 1;
  if (a.length === 0) {
    t.step({ caption: { key: 'mbs.empty' }, annotations: { low, high } });
    return -1;
  }
  t.step({
    line: 'peak-init',
    caption: { key: a.length === 1 ? 'mbs.peak.one' : 'mbs.peak.start' },
    vars: { low, high },
    annotations: { low, high },
  });
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    t.count('reads');
    t.count('reads');
    t.count('comparisons');
    t.step({
      line: 'peak-mid',
      caption: {
        key: 'mbs.peak.mid',
        params: { low, high, mid, item: a[mid]!, next: a[mid + 1]! },
      },
      vars: { low, mid, high },
      annotations: { low, high, mid, extra: [{ label: 'mid+1', index: mid + 1 }] },
    });
    const uphill = a[mid]! < a[mid + 1]!;
    if (uphill) low = mid + 1;
    else high = mid;
    t.step({
      line: uphill ? 'peak-right' : 'peak-left',
      caption: {
        key: uphill ? 'mbs.peak.right' : 'mbs.peak.left',
        params: { item: a[mid]!, next: a[mid + 1]!, low, high },
      },
      vars: { low, mid, high },
      annotations: { low, high },
    });
  }
  t.step({
    line: 'peak-done',
    caption: { key: 'mbs.peak.done', params: { index: low, item: a[low]! } },
    vars: { low, high },
    annotations: { low, high, result: low },
  });
  return low;
}

/** How a capacity loads the weights: each day's weights in order, a new day when one won't fit. */
export function loadDays(weights: readonly number[], capacity: number): number[][] {
  const days: number[][] = [];
  for (const weight of weights) {
    const today = days.at(-1);
    const load = today?.reduce((sum, w) => sum + w, 0) ?? Infinity;
    if (today && load + weight <= capacity) today.push(weight);
    else days.push([weight]);
  }
  return days;
}

/** What a ship scene shows: the search, each checked capacity's days, and the loading table. */
type ShipLook = {
  low: number;
  high: number;
  mid?: number;
  /** Days needed by each capacity checked so far, by index. */
  checked: ReadonlyMap<number, number>;
  /** The loading table for this capacity, while it's being checked. */
  loading?: number[][];
  /** The answer, once low and high meet. */
  result?: number;
  /** The capacities are too many to draw. */
  error?: boolean;
};

export function shipToScene(model: ShipModel, look?: ShipLook): Scene {
  const { candidates, weights, days } = model;
  const meta = { weights: weights.join(' '), days };
  const room = Math.max(weights.length, 1);
  const table = (loading: number[][] = []): ArrayTable => ({
    columns: ['load'],
    rows: loading.map((day, d) => ({
      label: `day ${d + 1}`,
      cells: [
        {
          id: `load-${d}`,
          value: String(day.reduce((sum, w) => sum + w, 0)),
          detail: day.join('+'),
          state: d + 1 > days ? 'error' : 'default',
        },
      ],
    })),
    room,
    side: 'right',
  });
  if (!look) {
    return arrayToScene(candidates, {
      laneBelow: true,
      rows: [{ label: 'days', cells: [] }],
      rowRoom: candidates.size,
      table: table(),
      meta,
    });
  }
  if (look.error) return arrayToScene(candidates, { container: 'error', meta });
  const base = searchAnnotations(candidates, {
    low: look.low,
    high: look.high,
    ...(look.mid === undefined ? {} : { mid: look.mid }),
    ...(look.result === undefined ? {} : { result: look.result }),
  });
  const cells = [...look.checked].map(([index, needed]) => ({
    id: `days-${index}`,
    value: String(needed),
    at: index,
    state: (needed <= days ? 'found' : 'error') as ElementState,
  }));
  return arrayToScene(candidates, {
    ...base,
    rows: [{ label: 'days', cells }],
    rowRoom: candidates.size,
    table: table(look.loading),
    meta: { ...meta, range: range(look.low, look.high), low: look.low, high: look.high },
  });
}

type ShipTracer = Tracer<ShipModel, ShipLook>;

/** The smallest capacity that ships every weight, in order, within the days allowed. */
export function shipCapacity(t: ShipTracer): number {
  const { weights, days, from, candidates, tooMany } = t.model;
  const checked = new Map<number, number>();
  if (tooMany) {
    t.step({
      caption: {
        key: 'mbs.cap.too-many',
        params: { from: tooMany.from, to: tooMany.to, max: config.engine.maxItems },
      },
      annotations: { low: 0, high: -1, checked, error: true },
    });
    return -1;
  }
  if (weights.length === 0) {
    t.step({ caption: { key: 'mbs.empty' }, annotations: { low: 0, high: -1, checked } });
    return -1;
  }
  let low = 0;
  let high = candidates.size - 1;
  const capacity = (index: number) => from + index;
  t.step({
    line: 'cap-init',
    caption: {
      key: 'mbs.cap.start',
      params: { days, from: capacity(low), to: capacity(high) },
    },
    vars: { low: capacity(low), high: capacity(high) },
    annotations: { low, high, checked },
  });
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    t.step({
      line: 'cap-mid',
      caption: {
        key: 'binary-search.mid',
        params: { low, high, mid, item: capacity(mid) },
      },
      vars: { low: capacity(low), mid: capacity(mid), high: capacity(high) },
      annotations: { low, high, mid, checked },
    });
    const loading = loadDays(weights, capacity(mid));
    const needed = loading.length;
    const works = needed <= days;
    checked.set(mid, needed);
    t.count('reads');
    t.count('comparisons');
    t.step({
      line: 'cap-check',
      caption: {
        key: works ? 'mbs.cap.works' : 'mbs.cap.fails',
        params: { capacity: capacity(mid), needed, days },
      },
      vars: { mid: capacity(mid), needed },
      annotations: { low, high, mid, checked, loading },
    });
    if (works) high = mid;
    else low = mid + 1;
    t.step({
      line: works ? 'cap-works' : 'cap-fails',
      caption: {
        key: works ? 'mbs.cap.go-left' : 'mbs.cap.go-right',
        params: { capacity: capacity(mid), low: capacity(low), high: capacity(high) },
      },
      vars: { low: capacity(low), high: capacity(high) },
      annotations: { low, high, checked },
    });
  }
  const answer = capacity(low);
  const loading = loadDays(weights, answer);
  t.step({
    line: 'cap-done',
    caption: {
      key: checked.has(low) ? 'mbs.cap.done' : 'mbs.cap.done-unchecked',
      params: { capacity: answer, needed: loading.length, days, checks: checked.size },
    },
    vars: { answer },
    annotations: { low, high, checked, loading, result: low },
  });
  return answer;
}

export type RotatedOperation = { type: 'search'; target: number } | { type: 'whichHalf' };

/** Runs a rotated-array search: the trace to play, and the array to continue from. */
export function traceRotated(
  model: ArrayModel,
  operation: RotatedOperation,
): { trace: Trace<unknown>; model: ArrayModel } {
  return runTrace(
    {
      operation: `rotated-search.${operation.type}`,
      model,
      toScene: lookScene,
      describe: describeSearch,
    },
    (t): unknown =>
      operation.type === 'search'
        ? rotatedSearch(t, operation.target)
        : rotatedSearch(t, Number.NaN, true),
  );
}

/** Runs find-a-peak: the trace to play, and the array to continue from. */
export function tracePeak(model: ArrayModel): { trace: Trace<unknown>; model: ArrayModel } {
  return runTrace(
    { operation: 'find-peak.findPeak', model, toScene: lookScene, describe: describeSearch },
    (t): unknown => findPeak(t),
  );
}

/** Runs the smallest-capacity search: the trace to play, and the model to continue from. */
export function traceShip(model: ShipModel): { trace: Trace<unknown>; model: ShipModel } {
  return runTrace(
    {
      operation: 'ship-capacity.shipCapacity',
      model,
      toScene: shipToScene,
      describe: describeShip,
    },
    (t): unknown => shipCapacity(t),
  );
}

/** Screen-reader text for a ship scene: Binary Search's, then the weights and days allowed. */
export function describeShip(scene: Scene): string {
  const meta = scene.meta ?? {};
  return `${describeSearch(scene)} Weights ${meta.weights}, within ${meta.days} days.`;
}

export const rotatedToScene = (model: ArrayModel): Scene => lookScene(model);
