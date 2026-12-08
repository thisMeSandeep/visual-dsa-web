/**
 * Hash map lookups (docs/patterns.md PT-3): remember what you've seen in a map, so "have I seen
 * this?" or "how many of these?" takes one step instead of a scan. Three classics on an array
 * with the map drawn as a table beside it (key → value):
 *
 * - pair with a target sum in an unsorted array (value → index),
 * - valid anagram (letter → count: up for the first word, down for the second),
 * - first unique character (letter → count, then a second pass).
 *
 * Code line ids (hash-map-lookups sample): pair-start, pair-found, pair-store, pair-none
 * (pairSum); count-start, count-add (count, shared by the two letter problems);
 * anagram-lengths, anagram-take, anagram-missing, anagram-done (anagram); unique-check,
 * unique-found, unique-none (firstUnique).
 * Caption keys: the `map.*` keys in content/captions.ts.
 */
import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Scene, Trace } from '../../core/types';
import {
  arrayToScene,
  createArray,
  type ArrayAnnotations,
  type ArrayModel,
  type ArrayPointer,
  type ArrayRow,
} from '../../structures/array';
import { describePattern } from './describe';

export type HashMapModel = Readonly<{
  /** The numbers (pair sum) or the first word's letters, one per slot. */
  array: ArrayModel;
  /** The anagram's second word, letter by letter, drawn as a row under the array. */
  second: readonly string[];
}>;

/** Numbers, one word's letters, or two words' letters (the second as a row). */
export function createHashMapArray(
  items: readonly string[] = [],
  second: readonly string[] = [],
): HashMapModel {
  return { array: createArray(items, Math.max(items.length, 1)), second };
}

/** A word as its letters, in capitals. */
export const lettersOf = (word: string) => [...word.toUpperCase()];

const SECOND_ROW = 'word 2';
const secondId = (index: number) => `second-${index}`;

/** The array, the second word's row (if any) and the map beside them. */
export const hashMapToScene = (model: HashMapModel, annotations: ArrayAnnotations = {}): Scene =>
  arrayToScene(model.array, {
    ...(model.second.length > 0 && !annotations.rows
      ? {
          rows: [
            {
              label: SECOND_ROW,
              cells: model.second.map((value, index) => ({ id: secondId(index), value })),
            },
          ],
        }
      : {}),
    ...annotations,
  });

type MapTracer = Tracer<HashMapModel, ArrayAnnotations>;

/** The map as it stands: insertion order, its value, and a state per key. */
type MapView = Map<string, { value: string; state?: ElementState }>;

const valueAt = (t: MapTracer, index: number) => t.model.array.slots[index]!.value;

/** The map as a table beside the array, keeping room for `room` keys. */
function mapTable(
  map: MapView,
  column: string,
  room: number,
  states: Readonly<Record<string, ElementState>> = {},
): ArrayAnnotations['table'] {
  const rows: ArrayRow[] = [...map].map(([key, entry]) => ({
    label: key,
    cells: [
      { id: `map-${key}`, value: entry.value, state: states[key] ?? entry.state ?? 'default' },
    ],
  }));
  return { columns: [column], rows, room, side: 'right' };
}

/** Item states by index; empty slots are skipped. */
function byIndex(
  t: MapTracer,
  states: Readonly<Record<number, ElementState>>,
): Record<string, ElementState> {
  const result: Record<string, ElementState> = {};
  t.model.array.slots.forEach((item, index) => {
    const state = item ? states[index] : undefined;
    if (item && state) result[item.id] = state;
  });
  return result;
}

const at = (index: number): ArrayPointer[] => [{ label: 'i', index }];

/**
 * Two numbers that add up to `target`, in an unsorted array, in one pass: for each item, look
 * up `target − item` among the items already seen (value → index); if it isn't there, remember
 * this item. The pair's indices, or undefined.
 */
export function pairSum(t: MapTracer, target: number): [number, number] | undefined {
  const n = t.model.array.size;
  const seen: MapView = new Map();
  const table = (states: Record<string, ElementState> = {}) => mapTable(seen, 'index', n, states);
  if (n < 2) {
    t.step({ caption: { key: 'map.pair.too-short', params: { size: n, target } } });
    return undefined;
  }
  const done = new Set<number>();
  /** Items already looked at, dimmed once they're in the map; picked ones on top. */
  const items = (picked: Record<number, ElementState>) =>
    byIndex(t, {
      ...Object.fromEntries([...done].map((index) => [index, 'visited' as const])),
      ...picked,
    });

  t.step({
    line: 'pair-start',
    caption: { key: 'map.pair.start', params: { target } },
    vars: { target },
    annotations: { table: table() },
  });
  for (let i = 0; i < n; i++) {
    const value = valueAt(t, i);
    const need = target - Number(value);
    const key = String(need);
    t.count('reads');
    t.count('comparisons');
    const match = seen.get(key);
    if (match) {
      const j = Number(match.value);
      t.step({
        line: 'pair-found',
        caption: {
          key: 'map.pair.found',
          params: { need: key, value, target, first: j, second: i },
        },
        vars: { i, value, need },
        annotations: {
          highlight: items({ [j]: 'found', [i]: 'found' }),
          pointers: at(i),
          table: table({ [key]: 'found' }),
        },
      });
      return [j, i];
    }
    seen.set(value, { value: String(i) });
    t.count('writes');
    t.step({
      line: 'pair-store',
      caption: { key: 'map.pair.store', params: { need: key, value, index: i } },
      vars: { i, value, need },
      annotations: {
        highlight: items({ [i]: 'active' }),
        pointers: at(i),
        table: table({ [value]: 'new' }),
      },
    });
    done.add(i);
  }
  t.step({
    line: 'pair-none',
    caption: { key: 'map.pair.none', params: { target } },
    annotations: { allItems: 'dimmed', table: table() },
  });
  return undefined;
}

/** How many different letters there are: the most keys the count table will hold. */
const distinct = (letters: readonly string[]) => new Set(letters).size;

/**
 * Counts the array's letters into `counts`, one step each. `room` is how many keys to keep room
 * for in the table, so it doesn't grow as letters arrive.
 */
function countLetters(t: MapTracer, counts: MapView, room: number): void {
  const n = t.model.array.size;
  t.step({
    line: 'count-start',
    caption: { key: 'map.count.start' },
    annotations: { table: mapTable(counts, 'count', room) },
  });
  for (let i = 0; i < n; i++) {
    const letter = valueAt(t, i);
    const count = Number(counts.get(letter)?.value ?? 0) + 1;
    counts.set(letter, { value: String(count) });
    t.count('reads');
    t.count('writes');
    t.step({
      line: 'count-add',
      caption: {
        key: count === 1 ? 'map.count.first' : 'map.count.again',
        params: { letter, count },
      },
      vars: { i, letter, count },
      annotations: {
        highlight: byIndex(t, { [i]: 'active' }),
        pointers: at(i),
        table: mapTable(counts, 'count', room, { [letter]: 'new' }),
      },
    });
  }
}

/**
 * Whether the second word uses exactly the first word's letters: count the first word's letters
 * up, then the second word's down. A count that would drop below 0 (or a letter never counted)
 * means no. Equal lengths and every count back to 0 means yes.
 */
export function anagram(t: MapTracer): boolean {
  const first = t.model.array.slots.slice(0, t.model.array.size).map((item) => item!.value);
  const second = t.model.second;
  const a = first.join('');
  const b = second.join('');
  if (first.length === 0 || second.length === 0) {
    t.step({ caption: { key: 'map.anagram.empty' } });
    return false;
  }
  if (first.length !== second.length) {
    t.step({
      line: 'anagram-lengths',
      caption: {
        key: 'map.anagram.lengths',
        params: { a, b, na: first.length, nb: second.length },
      },
      annotations: { allItems: 'dimmed' },
    });
    return false;
  }
  const counts: MapView = new Map();
  const room = distinct(first);
  countLetters(t, counts, room);

  /** The second word's row, with one letter picked out. */
  const row = (index: number, state: ElementState): Pick<ArrayAnnotations, 'rows'> => ({
    rows: [
      {
        label: SECOND_ROW,
        cells: second.map((value, k) => ({
          id: secondId(k),
          value,
          state: k === index ? state : k < index ? 'visited' : 'default',
        })),
      },
    ],
  });
  for (let k = 0; k < second.length; k++) {
    const letter = second[k]!;
    const count = Number(counts.get(letter)?.value ?? 0);
    t.count('reads');
    t.count('comparisons');
    if (count === 0) {
      t.step({
        line: 'anagram-missing',
        caption: { key: 'map.anagram.missing', params: { letter, a, b } },
        vars: { letter, count },
        annotations: {
          ...row(k, 'error'),
          table: mapTable(counts, 'count', room, counts.has(letter) ? { [letter]: 'error' } : {}),
        },
      });
      return false;
    }
    counts.set(letter, { value: String(count - 1) });
    t.count('writes');
    t.step({
      line: 'anagram-take',
      caption: { key: 'map.anagram.take', params: { letter, count: count - 1 } },
      vars: { letter, count: count - 1 },
      annotations: {
        ...row(k, 'active'),
        table: mapTable(counts, 'count', room, { [letter]: 'active' }),
      },
    });
  }
  const all = Object.fromEntries([...counts.keys()].map((key) => [key, 'found' as const]));
  t.step({
    line: 'anagram-done',
    caption: { key: 'map.anagram.yes', params: { a, b } },
    annotations: {
      allItems: 'found',
      ...row(second.length, 'visited'),
      table: mapTable(counts, 'count', room, all),
    },
  });
  return true;
}

/**
 * The first letter that appears only once: count every letter, then walk the word again and stop
 * at the first with a count of 1. Its index, or -1.
 */
export function firstUnique(t: MapTracer): number {
  const n = t.model.array.size;
  if (n === 0) {
    t.step({ caption: { key: 'map.unique.empty' } });
    return -1;
  }
  const letters = t.model.array.slots.slice(0, n).map((item) => item!.value);
  const counts: MapView = new Map();
  const room = distinct(letters);
  countLetters(t, counts, room);

  for (let i = 0; i < n; i++) {
    const letter = letters[i]!;
    const count = Number(counts.get(letter)!.value);
    t.count('reads');
    t.count('comparisons');
    if (count === 1) {
      t.step({
        line: 'unique-found',
        caption: { key: 'map.unique.found', params: { letter, index: i } },
        vars: { i, letter, count },
        annotations: {
          highlight: byIndex(t, { [i]: 'found' }),
          pointers: at(i),
          table: mapTable(counts, 'count', room, { [letter]: 'found' }),
        },
      });
      return i;
    }
    t.step({
      line: 'unique-check',
      caption: { key: 'map.unique.repeat', params: { letter, count } },
      vars: { i, letter, count },
      annotations: {
        highlight: byIndex(t, { [i]: 'dimmed' }),
        pointers: at(i),
        table: mapTable(counts, 'count', room, { [letter]: 'active' }),
      },
    });
  }
  t.step({
    line: 'unique-none',
    caption: { key: 'map.unique.none' },
    annotations: { allItems: 'dimmed', table: mapTable(counts, 'count', room) },
  });
  return -1;
}

export type HashMapOperation =
  { type: 'pairSum'; target: number } | { type: 'anagram' } | { type: 'firstUnique' };

/** Runs one hash-map operation: the trace to play, and the model to continue from. */
export function traceHashMap(
  model: HashMapModel,
  operation: HashMapOperation,
): { trace: Trace<unknown>; model: HashMapModel } {
  return runTrace(
    {
      operation: `hash-map-lookups.${operation.type}`,
      model,
      toScene: hashMapToScene,
      describe: describePattern,
    },
    (t): unknown => {
      switch (operation.type) {
        case 'pairSum':
          return pairSum(t, operation.target);
        case 'anagram':
          return anagram(t);
        case 'firstUnique':
          return firstUnique(t);
      }
    },
  );
}
