/**
 * Intervals on a number line (docs/patterns.md PT-13): the model, its scene and its screen-reader
 * text. Four problems share it, each with its input above and its result below:
 *
 * - merge: overlapping intervals joined into one `merged` lane.
 * - insert: a sorted list with no overlaps, and a new interval to fit into it.
 * - rooms: meetings move down into rooms as a sweep reaches them.
 * - keep: the most intervals that don't overlap move down into one `kept` lane.
 *
 * Merge and insert make a new list, so their result is copies; a meeting in a room is the meeting
 * itself, so it moves. Plain immutable data plus pure functions.
 */
import { config } from '@/config';

import type { ElementState, Scene, SceneElement } from '../../core/types';

/** Where an interval starts and ends. The start is always before the end. */
export type Span = Readonly<{ start: number; end: number }>;
export type Interval = Span & Readonly<{ id: string }>;

export type IntervalProblem = 'merge' | 'insert' | 'rooms' | 'keep';

export type IntervalsModel = Readonly<{
  problem: IntervalProblem;
  /** The input, in lane order from the top. An insert's list shares one lane. */
  items: readonly Interval[];
  order: 'given' | 'start' | 'end';
  /** Insert: the new interval, and how far it has grown by taking in others. */
  added?: Span;
  grown?: Span;
  /** Insert: the list wasn't sorted, or had overlaps, so it was merged first. */
  tidied?: boolean;
  /** The result of merge and insert, left to right. */
  merged: readonly Span[];
  /** Rooms and keep: the result lane an interval moved to, by its id. */
  placed: Readonly<Record<string, number>>;
  /** The answer, once it's worked out. */
  answer?: number;
}>;

/** Per-step highlights. */
export type IntervalAnnotations = {
  /** States by element id: an interval's, NEW_ID, or `mergedId(k)`. */
  states?: Readonly<Record<string, ElementState>>;
  /** A line across every lane: the sweep, or the end that matters now. */
  line?: Readonly<{ at: number; label: string }>;
};

export const NEW_ID = 'new';
export const mergedId = (k: number) => `merged-${k}`;

const { range, maxIntervals } = config.patterns.intervals;

/** "1–4": an interval as the canvas and captions show it. */
export const spanText = ({ start, end }: Span) => `${start}–${end}`;

/** Why a pair isn't an interval the number line can draw, or undefined if it is. */
export function spanProblem({ start, end }: Span): string | undefined {
  const inRange = (n: number) => Number.isInteger(n) && n >= range.min && n <= range.max;
  if (!inRange(start) || !inRange(end)) {
    return `Use whole numbers from ${range.min} to ${range.max}: ${start}-${end} isn’t.`;
  }
  if (start >= end) return `An interval ends after it starts: ${start}-${end} doesn’t.`;
  return undefined;
}

export const byStart = (a: Span, b: Span) => a.start - b.start || a.end - b.end;
export const byEnd = (a: Span, b: Span) => a.end - b.end || a.start - b.start;

/** The spans sorted by start, with any that overlap or touch joined. */
export function mergeSpans(spans: readonly Span[]): Span[] {
  const merged: Span[] = [];
  for (const { start, end } of [...spans].sort(byStart)) {
    const last = merged.at(-1);
    if (last && start <= last.end) {
      merged[merged.length - 1] = { start: last.start, end: Math.max(last.end, end) };
    } else {
      merged.push({ start, end });
    }
  }
  return merged;
}

/** The most intervals going on at one moment. One that ends as another starts doesn't count. */
export const busiest = (spans: readonly Span[]) =>
  Math.max(
    0,
    ...spans.map(({ start }) => spans.filter((s) => s.start <= start && start < s.end).length),
  );

/** A problem's intervals in the order given. Throws RangeError for ones that can't be drawn. */
export function createIntervals(
  problem: IntervalProblem,
  spans: readonly Span[],
  added?: Span,
): IntervalsModel {
  if (spans.length > maxIntervals) {
    throw new RangeError(`At most ${maxIntervals} intervals fit, got ${spans.length}`);
  }
  for (const span of added ? [...spans, added] : spans) {
    const trouble = spanProblem(span);
    if (trouble) throw new RangeError(trouble);
  }
  if (problem === 'insert' && !added) throw new RangeError('An insert needs a new interval');

  const list = problem === 'insert' ? mergeSpans(spans) : spans;
  const tidied =
    list.length !== spans.length ||
    list.some((s, i) => s.start !== spans[i]!.start || s.end !== spans[i]!.end);
  return {
    problem,
    items: list.map(({ start, end }, i) => ({ id: `interval-${i}`, start, end })),
    order: problem === 'insert' ? 'start' : 'given',
    ...(added ? { added: { start: added.start, end: added.end } } : {}),
    ...(tidied ? { tidied } : {}),
    merged: [],
    placed: {},
  };
}

/** The same intervals with no result yet, ready to run again. */
export function cleared(model: IntervalsModel): IntervalsModel {
  const { grown: _grown, answer: _answer, ...rest } = model;
  return { ...rest, merged: [], placed: {} };
}

const ORDER_NAMES = { given: 'input', start: 'by start', end: 'by end' } as const;

/** The name of result lane `k`. It's shown once the lane holds something. */
const resultName = (problem: IntervalProblem, k: number) =>
  ({ merge: 'merged', insert: 'result', rooms: `room ${k + 1}`, keep: 'kept' })[problem];

/**
 * Intervals → scene for the `timeline` renderer: a cell in a `span` slot per bar, and in meta the
 * lane names (`lanes`, joined by |, blank for none), how many of them are the input's
 * (`inputLanes`), the number line's ends (`from`, `to`) and the line across the lanes (`line`,
 * `lineLabel`). Every lane the result will need is there from the start, so nothing jumps.
 */
export function intervalsToScene(
  model: IntervalsModel,
  { states = {}, line }: IntervalAnnotations = {},
): Scene {
  const { problem, items, added, merged, placed } = model;
  const insert = problem === 'insert';
  const inputLanes = insert ? 2 : Math.max(1, items.length);
  const resultLanes = problem === 'rooms' ? Math.max(1, busiest(items)) : 1;
  const bar = (id: string, span: Span, lane: number): SceneElement => ({
    kind: 'cell',
    id,
    value: spanText(span),
    state: states[id] ?? 'default',
    slot: { type: 'span', start: span.start, end: span.end, lane },
  });
  const spans = added ? [...items, added] : items;
  const used = new Set(merged.length > 0 ? [0] : Object.values(placed));
  const lanes = [
    ...(insert
      ? ['list', 'new']
      : Array.from({ length: inputLanes }, (_, i) => (i === 0 ? ORDER_NAMES[model.order] : ''))),
    ...Array.from({ length: resultLanes }, (_, k) => (used.has(k) ? resultName(problem, k) : '')),
  ];
  const result = merged.length || Object.keys(placed).length;
  return {
    renderer: 'timeline',
    elements: [
      ...items.map((item, i) => {
        const moved = placed[item.id];
        return bar(item.id, item, moved === undefined ? (insert ? 0 : i) : inputLanes + moved);
      }),
      ...(added ? [bar(NEW_ID, model.grown ?? added, 1)] : []),
      ...merged.map((span, k) => bar(mergedId(k), span, inputLanes)),
    ],
    meta: {
      problem,
      lanes: lanes.join('|'),
      inputLanes,
      from: spans.length > 0 ? Math.min(...spans.map((s) => s.start)) : range.min,
      to: spans.length > 0 ? Math.max(...spans.map((s) => s.end)) : range.max,
      ...(line ? { line: line.at, lineLabel: line.label } : {}),
      // For the sandbox's stat strip.
      size: items.length,
      ...(problem !== 'rooms' && result > 0 ? { result } : {}),
      ...(problem === 'rooms' && used.size > 0 ? { result: used.size } : {}),
      ...(model.answer === undefined ? {} : { answer: model.answer }),
    },
  };
}

const STATE_WORDS: Partial<Record<ElementState, string>> = {
  active: ' (current)',
  found: ' (answer)',
  dimmed: ' (skipped)',
};

/**
 * Screen-reader summary of a timeline (F-1105), e.g. "Number line from 1 to 14. By start: 1 to 4,
 * 3 to 5 (current). Merged: 1 to 4. The line marks end 4."
 */
export function describeIntervals(scene: Scene): string {
  const meta = scene.meta ?? {};
  const groups: { name: string; bars: string[] }[] = [];
  String(meta.lanes ?? '')
    .split('|')
    .forEach((name, lane) => {
      // The input's lanes share the first one's name; a result lane has its own, or is unused.
      if (name !== '') groups.push({ name, bars: [] });
      else if (lane >= Number(meta.inputLanes)) return;
      for (const element of scene.elements) {
        if (element.kind !== 'cell' || element.slot.type !== 'span') continue;
        if (element.slot.lane !== lane) continue;
        const { start, end } = element.slot;
        groups.at(-1)?.bars.push(`${start} to ${end}${STATE_WORDS[element.state] ?? ''}`);
      }
    });
  return [
    `Number line from ${meta.from} to ${meta.to}.`,
    ...groups.map(
      ({ name, bars }) =>
        `${name.charAt(0).toUpperCase()}${name.slice(1)}: ${bars.join(', ') || 'none'}.`,
    ),
    ...(meta.lineLabel === undefined ? [] : [`The line marks ${meta.lineLabel}.`]),
    ...(meta.answer === undefined ? [] : [`The answer is ${meta.answer}.`]),
  ].join(' ');
}
