/**
 * Monotonic stack (docs/patterns.md PT-5): a stack kept in order, so each item waits on it until
 * the item that answers it arrives. Anything smaller than a new item can never be the answer for
 * a later item, so it leaves the stack; each index is pushed and popped once, which is O(n).
 * Drawn on an array with the stack as a row under it (each cell: the value, its index beneath)
 * and the answers in a second row, each under its own item.
 *
 * - next greater element: the first bigger item to the right, or – (none),
 * - days until warmer: the same scan, answering with the distance, or 0,
 * - largest rectangle in a histogram: a rising stack of heights; a lower bar pops the taller
 *   ones, and each popped bar's widest rectangle is measured then. A height of 0 past the end
 *   pops the rest.
 *
 * Code line ids (monotonic-stack sample): next-start, next-pop, next-push, next-done
 * (nextGreater); warm-start, warm-pop, warm-push, warm-done (warmer); rect-start, rect-pop,
 * rect-push, rect-end, rect-done (largestRectangle).
 * Caption keys: the `mono.*` keys in content/captions.ts.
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

/** Numbers, one per slot. */
export function createStackArray(values: readonly string[] = []): ArrayModel {
  return createArray(values, Math.max(values.length, 1));
}

export const monoToScene = (model: ArrayModel, annotations: ArrayAnnotations = {}): Scene =>
  arrayToScene(model, annotations);

type MonoTracer = Tracer<ArrayModel, ArrayAnnotations>;

const STACK_ROW = 'stack';
const NONE = '–';

/** What differs between the two scans for a bigger item: names, the answer when none, captions. */
const SCANS = {
  next: {
    line: { start: 'next-start', pop: 'next-pop', push: 'next-push', done: 'next-done' },
    row: 'next greater',
    none: NONE,
    caption: {
      start: 'mono.next.start',
      pop: 'mono.next.pop',
      push: 'mono.next.push',
      pushEmpty: 'mono.next.push-empty',
      done: 'mono.next.done',
      doneOne: 'mono.next.done-one',
    },
  },
  warmer: {
    line: { start: 'warm-start', pop: 'warm-pop', push: 'warm-push', done: 'warm-done' },
    row: 'days',
    none: '0',
    caption: {
      start: 'mono.warm.start',
      pop: 'mono.warm.pop',
      push: 'mono.warm.push',
      pushEmpty: 'mono.warm.push-empty',
      done: 'mono.warm.done',
      doneOne: 'mono.warm.done-one',
    },
  },
} as const;

/** What one item's state is, by index. */
type States = Readonly<Record<number, ElementState>>;

/** A step's drawing: the stack row (and the answers row), plus the items' states. */
function drawing(
  t: MonoTracer,
  stack: readonly number[],
  options: {
    items?: States;
    stackStates?: States;
    /** Indices of items leaving the stack this step, still drawn where they were. */
    leaving?: readonly number[];
    answers?: { label: string; values: ReadonlyMap<number, string>; states?: States };
    pointer?: number;
    meta?: Readonly<Record<string, number | string>>;
  },
): ArrayAnnotations {
  const n = t.model.size;
  const itemAt = (index: number) => t.model.slots[index]!;
  const shown = [...stack, ...(options.leaving ?? [])];
  const rows: ArrayRow[] = [
    {
      label: STACK_ROW,
      cells: shown.map((index, position) => ({
        id: `stack-${itemAt(index).id}`,
        value: itemAt(index).value,
        detail: `i=${index}`,
        state: position >= stack.length ? 'dimmed' : (options.stackStates?.[index] ?? 'visited'),
      })),
    },
  ];
  if (options.answers) {
    const { label, values, states } = options.answers;
    rows.push({
      label,
      cells: [...values].map(([index, value]) => ({
        id: `answer-${itemAt(index).id}`,
        value,
        at: index,
        state: states?.[index] ?? 'default',
      })),
    });
  }
  const highlight: Record<string, ElementState> = {};
  for (const [index, state] of Object.entries(options.items ?? {})) {
    const item = t.model.slots[Number(index)];
    if (item) highlight[item.id] = state;
  }
  const pointers: ArrayPointer[] =
    options.pointer !== undefined && options.pointer < n
      ? [{ label: 'i', index: options.pointer }]
      : [];
  return {
    highlight,
    pointers,
    rows,
    rowRoom: n,
    ...(options.meta ? { meta: options.meta } : {}),
  };
}

const numbersOf = (t: MonoTracer) =>
  t.model.slots.slice(0, t.model.size).map((item) => Number(item!.value));

/**
 * For each item, the first bigger item to its right: `next` answers with that item, `warmer`
 * with how many places later it comes. The stack holds the items still waiting, getting smaller
 * from bottom to top.
 */
function scanForGreater(t: MonoTracer, kind: 'next' | 'warmer'): string[] {
  const numbers = numbersOf(t);
  const n = numbers.length;
  const { line, row: label, none, caption } = SCANS[kind];
  const answers = new Map<number, string>();
  const stack: number[] = [];
  const answerRow = (states?: States) => ({
    label,
    values: answers,
    ...(states ? { states } : {}),
  });
  if (n === 0) {
    t.step({ caption: { key: 'mono.empty' } });
    return [];
  }

  t.step({
    line: line.start,
    caption: { key: caption.start },
    annotations: drawing(t, stack, { answers: answerRow() }),
  });
  for (let i = 0; i < n; i++) {
    const value = numbers[i]!;
    t.count('reads');
    while (stack.length > 0) {
      const j = stack.at(-1)!;
      t.count('comparisons');
      if (numbers[j]! >= value) break;
      stack.pop();
      const answer = kind === 'next' ? String(value) : String(i - j);
      answers.set(j, answer);
      t.count('writes');
      t.step({
        line: line.pop,
        caption: {
          key: caption.pop,
          params: { value, top: numbers[j]!, j, i, days: i - j },
        },
        vars: { i, value, top: numbers[j]! },
        annotations: drawing(t, stack, {
          items: { [i]: 'active', [j]: 'found' },
          leaving: [j],
          answers: answerRow({ [j]: 'new' }),
          pointer: i,
        }),
      });
    }
    const below = stack.at(-1);
    stack.push(i);
    t.step({
      line: line.push,
      caption:
        below === undefined
          ? { key: caption.pushEmpty, params: { value, i } }
          : { key: caption.push, params: { value, i, below: numbers[below]! } },
      vars: { i, value },
      annotations: drawing(t, stack, {
        items: { [i]: 'active' },
        stackStates: { [i]: 'new' },
        answers: answerRow(),
        pointer: i,
      }),
    });
  }
  const waiting = [...stack];
  for (const j of waiting) answers.set(j, none);
  t.step({
    line: line.done,
    caption: {
      key: waiting.length === 1 ? caption.doneOne : caption.done,
      params: { left: waiting.map((j) => numbers[j]!).join(', ') },
    },
    annotations: drawing(t, [], {
      items: Object.fromEntries(waiting.map((j) => [j, 'dimmed' as const])),
      leaving: waiting,
      answers: answerRow(Object.fromEntries(waiting.map((j) => [j, 'new' as const]))),
    }),
  });
  return Array.from({ length: n }, (_, index) => answers.get(index)!);
}

/** The next greater element for each item, or – when none comes after it. */
export const nextGreater = (t: MonoTracer) => scanForGreater(t, 'next');

/** For each day, how many days until a warmer one, or 0. */
export const warmer = (t: MonoTracer) => scanForGreater(t, 'warmer').map((days) => Number(days));

/** The same state for indices from…to, inclusive. */
const span = (from: number, to: number, state: ElementState): States =>
  Object.fromEntries(
    Array.from({ length: Math.max(0, to - from + 1) }, (_, k) => [from + k, state]),
  );

/**
 * The largest rectangle under a histogram of these heights. The stack holds bars of rising
 * height. A lower bar (or 0 past the end) pops each taller one: the popped bar's rectangle
 * reaches from just after the bar below it on the stack to just before the lower bar.
 */
export function largestRectangle(t: MonoTracer): number {
  const heights = numbersOf(t);
  const n = heights.length;
  if (n === 0) {
    t.step({ caption: { key: 'mono.empty' } });
    return 0;
  }
  const stack: number[] = [];
  let best = 0;
  let bestSpan: [number, number] = [0, -1];
  let bestHeight = 0;

  t.step({
    line: 'rect-start',
    caption: { key: 'mono.rect.start' },
    annotations: drawing(t, stack, { meta: { best } }),
  });
  for (let i = 0; i <= n; i++) {
    const height = i < n ? heights[i]! : 0;
    if (i < n) t.count('reads');
    else {
      t.step({
        line: 'rect-end',
        caption: { key: 'mono.rect.end' },
        annotations: drawing(t, stack, { meta: { best } }),
      });
    }
    while (stack.length > 0) {
      const j = stack.at(-1)!;
      t.count('comparisons');
      if (heights[j]! <= height) break;
      stack.pop();
      const left = stack.at(-1) ?? -1;
      const width = i - left - 1;
      const area = heights[j]! * width;
      const isBest = area > best;
      if (isBest) {
        best = area;
        bestSpan = [left + 1, i - 1];
        bestHeight = heights[j]!;
      }
      t.step({
        line: 'rect-pop',
        caption: {
          key:
            width === 1
              ? isBest
                ? 'mono.rect.pop-best-one'
                : 'mono.rect.pop-one'
              : isBest
                ? 'mono.rect.pop-best'
                : 'mono.rect.pop',
          params: {
            top: heights[j]!,
            from: left + 1,
            to: i - 1,
            width,
            area,
            best,
          },
        },
        vars: { i, height: heights[j]!, width, area, best },
        annotations: drawing(t, stack, {
          items: { ...span(left + 1, i - 1, 'found'), ...(i < n ? { [i]: 'active' } : {}) },
          leaving: [j],
          pointer: i,
          meta: { best },
        }),
      });
    }
    if (i < n) {
      const below = stack.at(-1);
      stack.push(i);
      t.step({
        line: 'rect-push',
        caption:
          below === undefined
            ? { key: 'mono.rect.push-empty', params: { value: height, i } }
            : { key: 'mono.rect.push', params: { value: height, i, below: heights[below]! } },
        vars: { i, height, best },
        annotations: drawing(t, stack, {
          items: { [i]: 'active' },
          stackStates: { [i]: 'new' },
          pointer: i,
          meta: { best },
        }),
      });
    }
  }
  const [from, to] = bestSpan;
  t.step({
    line: 'rect-done',
    caption: {
      key:
        best === 0 ? 'mono.rect.done-zero' : to === from ? 'mono.rect.done-one' : 'mono.rect.done',
      params: { best, from, to, width: to - from + 1, height: bestHeight },
    },
    annotations: drawing(t, stack, { items: span(from, to, 'found'), meta: { best } }),
  });
  return best;
}

export type MonoOperation =
  { type: 'nextGreater' } | { type: 'warmer' } | { type: 'largestRectangle' };

/** Runs one monotonic-stack operation: the trace to play, and the model to continue from. */
export function traceMono(
  model: ArrayModel,
  operation: MonoOperation,
): { trace: Trace<unknown>; model: ArrayModel } {
  return runTrace(
    {
      operation: `monotonic-stack.${operation.type}`,
      model,
      toScene: monoToScene,
      describe: describePattern,
    },
    (t): unknown => {
      switch (operation.type) {
        case 'nextGreater':
          return nextGreater(t);
        case 'warmer':
          return warmer(t);
        case 'largestRectangle':
          return largestRectangle(t);
      }
    },
  );
}
