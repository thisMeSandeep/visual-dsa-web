/**
 * Merge intervals (docs/patterns.md PT-13): sort, then one pass from left to right. After the
 * sort, each interval only has to be compared with one thing.
 *
 * - merge: sorted by start, compare with the last merged interval's end.
 * - insert: the list is sorted already, so copy what ends before the new one, take in what
 *   overlaps it, and copy the rest.
 * - rooms: sweep through time. A start takes a room and an end gives one back; the most in use at
 *   once is the answer.
 * - keep: sorted by end, keep each interval that starts once the last one kept has ended.
 *
 * Intervals that only touch (1–4 and 4–6) are joined by merge and insert, but can share a room or
 * both be kept: the first is over as the second starts.
 *
 * Code line ids (merge-intervals sample): merge-sort, merge-check, merge-grow, merge-add,
 * merge-done; ins-start, ins-before, ins-absorb, ins-place, ins-after, ins-done; rooms-sort,
 * rooms-free, rooms-start, rooms-done; keep-sort, keep-skip, keep-take, keep-done. Caption keys:
 * the `iv.*` keys in content/captions.ts.
 */
import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Trace } from '../../core/types';
import {
  byEnd,
  byStart,
  cleared,
  describeIntervals,
  intervalsToScene,
  mergedId,
  NEW_ID,
  spanText,
  type IntervalAnnotations,
  type Interval,
  type IntervalsModel,
  type Span,
} from './interval-model';

type IntervalsTracer = Tracer<IntervalsModel, IntervalAnnotations>;
type States = Record<string, ElementState>;

const allIn = (items: readonly Interval[], state: ElementState): States =>
  Object.fromEntries(items.map((item) => [item.id, state]));

const lineAtEnd = (end: number) => ({ at: end, label: `end ${end}` });
const lineAtTime = (time: number) => ({ at: time, label: `time ${time}` });

/** Puts the intervals in order, each moving to its new lane. True if they already were. */
function sortItems(t: IntervalsTracer, order: 'start' | 'end'): boolean {
  const before = t.model.items;
  const items = [...before].sort(order === 'start' ? byStart : byEnd);
  t.update((model) => ({ ...model, items, order }));
  return items.every((item, i) => item === before[i]);
}

const finish = (t: IntervalsTracer, answer: number) => t.update((model) => ({ ...model, answer }));

/** With no intervals there's nothing to do: one step says so. */
function nothingToDo(t: IntervalsTracer, line: string): boolean {
  if (t.model.items.length > 0) return false;
  finish(t, 0);
  t.step({ line, caption: { key: 'iv.empty' } });
  return true;
}

/** Only the sort, before and after, to show what it makes easy. */
function sort(t: IntervalsTracer): void {
  if (nothingToDo(t, 'merge-sort')) return;
  t.step({ caption: { key: 'iv.sort.before' } });
  const already = sortItems(t, 'start');
  t.step({
    line: 'merge-sort',
    caption: { key: already ? 'iv.sort.already' : 'iv.sort.after' },
  });
}

/* Merge ------------------------------------------------------------------------------------------ */

function merge(t: IntervalsTracer): number {
  if (nothingToDo(t, 'merge-done')) return 0;
  const already = sortItems(t, 'start');
  t.step({
    line: 'merge-sort',
    caption: { key: already ? 'iv.merge.sorted.already' : 'iv.merge.sorted' },
  });

  const { items } = t.model;
  const setMerged = (merged: readonly Span[]) => {
    t.update((model) => ({ ...model, merged }));
    t.count('writes');
  };
  items.forEach((item, i) => {
    const merged = t.model.merged;
    const last = merged.at(-1);
    const next = spanText(item);
    const vars = { start: item.start, end: item.end };
    const look = (current: number, line?: number): IntervalAnnotations => ({
      states: {
        ...allIn(items.slice(0, i), 'visited'),
        [item.id]: 'active',
        [mergedId(current)]: 'active',
      },
      ...(line === undefined ? {} : { line: lineAtEnd(line) }),
    });
    if (!last) {
      setMerged([{ start: item.start, end: item.end }]);
      t.step({
        line: 'merge-add',
        caption: { key: 'iv.merge.first', params: { next } },
        annotations: look(0),
        vars,
      });
      return;
    }

    const at = merged.length - 1;
    t.count('comparisons');
    t.step({
      line: 'merge-check',
      caption: {
        key: 'iv.merge.check',
        params: { next, start: item.start, last: spanText(last), lastEnd: last.end },
      },
      annotations: look(at, last.end),
      vars,
    });
    if (item.start > last.end) {
      setMerged([...merged, { start: item.start, end: item.end }]);
      t.step({
        line: 'merge-add',
        caption: { key: 'iv.merge.add', params: { next, last: spanText(last) } },
        annotations: look(at + 1),
        vars,
      });
      return;
    }
    const end = Math.max(last.end, item.end);
    setMerged([...merged.slice(0, -1), { start: last.start, end }]);
    t.step({
      line: 'merge-grow',
      caption: {
        key: end > last.end ? 'iv.merge.grow' : 'iv.merge.inside',
        params: { next, lastEnd: last.end, nextEnd: item.end, end },
      },
      annotations: look(at, end),
      vars,
    });
  });

  const { merged } = t.model;
  finish(t, merged.length);
  const same = merged.length === items.length;
  t.step({
    line: 'merge-done',
    caption: {
      key: same ? 'iv.merge.done.same' : 'iv.merge.done',
      params: { n: items.length, count: merged.length },
    },
    annotations: {
      states: {
        ...allIn(items, 'visited'),
        ...Object.fromEntries(merged.map((_, k) => [mergedId(k), 'found' as const])),
      },
    },
  });
  return merged.length;
}

/* Insert ----------------------------------------------------------------------------------------- */

function insert(t: IntervalsTracer): number {
  const { items, tidied } = t.model;
  let added: Span = t.model.added!;
  const copy = ({ start, end }: Span) => {
    t.update((model) => ({ ...model, merged: [...model.merged, { start, end }] }));
    t.count('writes');
  };
  /** Items before `i` are done; the current one and the last copy are what to look at. */
  const look = (i: number, extra: States = {}): IntervalAnnotations => ({
    states: {
      ...allIn(items.slice(0, i), 'visited'),
      ...extra,
    },
  });
  const lastCopy = () => mergedId(t.model.merged.length - 1);

  t.step({
    line: 'ins-start',
    caption: {
      key: items.length === 0 ? 'iv.ins.empty' : tidied ? 'iv.ins.tidied' : 'iv.ins.start',
      params: { added: spanText(added) },
    },
    annotations: look(0, { [NEW_ID]: 'active' }),
  });

  let i = 0;
  for (; i < items.length && items[i]!.end < added.start; i++) {
    const item = items[i]!;
    t.count('comparisons');
    copy(item);
    t.step({
      line: 'ins-before',
      caption: {
        key: 'iv.ins.before',
        params: { item: spanText(item), end: item.end, added: spanText(added), start: added.start },
      },
      annotations: look(i, { [item.id]: 'active', [lastCopy()]: 'active' }),
    });
  }
  for (; i < items.length && items[i]!.start <= added.end; i++) {
    const item = items[i]!;
    const grown: Span = {
      start: Math.min(added.start, item.start),
      end: Math.max(added.end, item.end),
    };
    const grew = grown.start !== added.start || grown.end !== added.end;
    t.count('comparisons');
    t.update((model) => ({ ...model, grown }));
    t.step({
      line: 'ins-absorb',
      caption: {
        key: grew ? 'iv.ins.absorb' : 'iv.ins.inside',
        params: {
          item: spanText(item),
          start: item.start,
          added: spanText(added),
          end: added.end,
          grown: spanText(grown),
        },
      },
      annotations: look(i, { [item.id]: 'active', [NEW_ID]: 'active' }),
    });
    added = grown;
  }

  const next = items[i];
  if (next) t.count('comparisons');
  copy(added);
  t.step({
    line: 'ins-place',
    caption: {
      key: next ? 'iv.ins.place' : 'iv.ins.place.last',
      params: { added: spanText(added), end: added.end, ...(next ? { item: spanText(next) } : {}) },
    },
    annotations: look(i, { [NEW_ID]: 'active', [lastCopy()]: 'active' }),
  });
  for (; i < items.length; i++) {
    const item = items[i]!;
    copy(item);
    t.step({
      line: 'ins-after',
      caption: { key: 'iv.ins.after', params: { item: spanText(item) } },
      annotations: look(i, {
        [NEW_ID]: 'visited',
        [item.id]: 'active',
        [lastCopy()]: 'active',
      }),
    });
  }

  const { merged } = t.model;
  finish(t, merged.length);
  t.step({
    line: 'ins-done',
    caption: { key: 'iv.ins.done' },
    annotations: look(items.length, {
      [NEW_ID]: 'visited',
      ...Object.fromEntries(merged.map((_, k) => [mergedId(k), 'found' as const])),
    }),
  });
  return merged.length;
}

/* Meeting rooms ---------------------------------------------------------------------------------- */

const roomsText = (count: number) => (count === 1 ? '1 room' : `${count} rooms`);

function rooms(t: IntervalsTracer): number {
  if (nothingToDo(t, 'rooms-done')) return 0;
  sortItems(t, 'start');
  t.step({ line: 'rooms-sort', caption: { key: 'iv.rooms.sorted' } });

  const { items } = t.model;
  const ends = [...items].sort(byEnd);
  const over: States = {};
  /** Which meeting has each room; undefined when it's free. */
  const inRoom: (Interval | undefined)[] = [];
  let ended = 0;
  let peak = 0;
  const used = () => inRoom.filter((meeting) => meeting !== undefined).length;

  for (const item of items) {
    while (ends[ended]!.end <= item.start) {
      const done = ends[ended]!;
      const room = inRoom.indexOf(done);
      inRoom[room] = undefined;
      over[done.id] = 'visited';
      ended++;
      t.count('comparisons');
      t.step({
        line: 'rooms-free',
        caption: {
          key: 'iv.rooms.free',
          params: {
            time: done.end,
            item: spanText(done),
            room: room + 1,
            used: roomsText(used()),
          },
        },
        annotations: { states: { ...over, [done.id]: 'active' }, line: lineAtTime(done.end) },
        vars: { rooms: used(), best: inRoom.length },
      });
    }
    t.count('comparisons');
    const free = inRoom.findIndex((meeting) => meeting === undefined);
    const opens = free === -1;
    const room = opens ? inRoom.length : free;
    inRoom[room] = item;
    if (opens) peak = item.start;
    t.update((model) => ({ ...model, placed: { ...model.placed, [item.id]: room } }));
    t.step({
      line: 'rooms-start',
      caption: {
        key: !opens ? 'iv.rooms.reuse' : room === 0 ? 'iv.rooms.first' : 'iv.rooms.open',
        params: {
          time: item.start,
          item: spanText(item),
          room: room + 1,
          used: roomsText(used()),
        },
      },
      annotations: { states: { ...over, [item.id]: 'active' }, line: lineAtTime(item.start) },
      vars: { rooms: used(), best: inRoom.length },
    });
  }

  const best = inRoom.length;
  finish(t, best);
  t.step({
    line: 'rooms-done',
    caption: { key: 'iv.rooms.done', params: { rooms: roomsText(best), time: peak } },
    annotations: {
      // The meetings that needed a room each, at the busiest moment.
      states: allIn(
        items.filter((item) => item.start <= peak && peak < item.end),
        'found',
      ),
      line: lineAtTime(peak),
    },
    vars: { best },
  });
  return best;
}

/* Most that don't overlap ------------------------------------------------------------------------- */

function keep(t: IntervalsTracer): number {
  if (nothingToDo(t, 'keep-done')) return 0;
  sortItems(t, 'end');
  t.step({ line: 'keep-sort', caption: { key: 'iv.keep.sorted' } });

  const { items } = t.model;
  const states: States = {};
  let last: Interval | undefined;
  let kept = 0;
  for (const item of items) {
    const fits = !last || item.start >= last.end;
    if (last) t.count('comparisons');
    if (fits) {
      kept++;
      t.update((model) => ({ ...model, placed: { ...model.placed, [item.id]: 0 } }));
    }
    t.step({
      line: fits ? 'keep-take' : 'keep-skip',
      caption: {
        key: !last ? 'iv.keep.first' : fits ? 'iv.keep.take' : 'iv.keep.skip',
        params: {
          item: spanText(item),
          start: item.start,
          end: item.end,
          ...(last ? { last: last.end } : {}),
        },
      },
      annotations: {
        states: { ...states, [item.id]: 'active' },
        ...(last ? { line: lineAtEnd(last.end) } : {}),
      },
      vars: { kept },
    });
    states[item.id] = fits ? 'found' : 'dimmed';
    if (fits) last = item;
  }

  finish(t, kept);
  t.step({
    line: 'keep-done',
    caption: {
      key: kept === items.length ? 'iv.keep.done.all' : 'iv.keep.done',
      params: { kept, n: items.length },
    },
    annotations: { states },
    vars: { kept },
  });
  return kept;
}

/* ------------------------------------------------------------------------------------------------ */

/** Runs the model's own problem, or only its sort: the trace to play, and the model it leaves. */
export function traceIntervals(
  model: IntervalsModel,
  operation: 'run' | 'sort' = 'run',
): { trace: Trace<number | undefined>; model: IntervalsModel } {
  return runTrace(
    {
      operation: `intervals.${operation === 'sort' ? 'sort' : model.problem}`,
      model: cleared(model),
      toScene: intervalsToScene,
      describe: describeIntervals,
    },
    (t): number | undefined => {
      if (operation === 'sort') {
        sort(t);
        return undefined;
      }
      return { merge, insert, rooms, keep }[t.model.problem](t);
    },
  );
}
