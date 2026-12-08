/**
 * In-place list reversal (docs/patterns.md PT-7): re-aim next pointers with prev, cur and next,
 * O(1) extra space. Every operation here reverses part of a list with Singly Linked List's own
 * loop (`flipLinks`), started with prev at the node after the part, so the part's first node
 * ends up pointing on past it; then the node before the part is pointed at its new front.
 *
 * - reverse a sublist: the nodes at indices left…right,
 * - reverse in groups of k: each run of k nodes; fewer than k left at the end stay as they are,
 * - palindrome list: find the middle with fast and slow pointers, reverse the second half, then
 *   walk both halves together comparing values.
 *
 * A link that skips nodes is drawn arcing over them until the row is redrawn in list order.
 *
 * Code line ids (list-reversal sample): reverse-save, reverse-flip, reverse-advance, reverse-head
 * (the shared reverse helper); between-start, between-walk, between-after, between-stitch, between-head
 * (reverseBetween); groups-count, groups-short, groups-stitch, groups-head, groups-next
 * (reverseGroups); pal-start, pal-move, pal-reverse, pal-compare, pal-false, pal-true
 * (palindrome).
 * Caption keys: the `rev.*` keys in content/captions.ts, with the `list.reverse.*` and
 * `fast.move*` ones they share.
 */
import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Trace } from '../../core/types';
import {
  createList,
  describeList,
  flipLinks,
  listToScene,
  nextEdgeId,
  nodeById,
  NULL_ID,
  order,
  tidied,
  type ListAnnotations,
  type ListModel,
} from '../../structures/linked-list';

/** A singly linked list of `values`, head first. */
export const createReversalList = (values: readonly string[] = []): ListModel => createList(values);

type ListTracer = Tracer<ListModel, ListAnnotations>;
type At = string | null;

const valueOf = (t: ListTracer, id: At) => (id === null ? 'null' : nodeById(t.model, id)!.value);
const nextOf = (t: ListTracer, id: At): At => (id === null ? null : nodeById(t.model, id)!.next);

/** Pointers by label (null ones point at null), the nodes picked out, and any meta. */
function look(
  pointers: Readonly<Record<string, At>>,
  highlight: Readonly<Record<string, ElementState>> = {},
  meta?: Readonly<Record<string, number>>,
): ListAnnotations {
  return {
    pointers: Object.fromEntries(
      Object.entries(pointers).map(([label, id]) => [label, id ?? NULL_ID]),
    ),
    highlight,
    ...(meta ? { meta } : {}),
  };
}

/** The same state for each of these nodes. */
const all = (ids: readonly string[], state: ElementState) =>
  Object.fromEntries(ids.map((id) => [id, state]));

/** Ids of the `count` nodes from `first`, following next. */
function run(t: ListTracer, first: At, count: number): string[] {
  const ids: string[] = [];
  for (let at = first; at !== null && ids.length < count; at = nextOf(t, at)) ids.push(at);
  return ids;
}

/** Reverses the nodes at indices left…right, inclusive. Returns the values, head first. */
export function reverseBetween(t: ListTracer, left: number, right: number): string[] {
  const n = order(t.model).length;
  if (n === 0) {
    t.step({ caption: { key: 'rev.empty' } });
    return [];
  }
  if (left < 0 || right >= n || left > right) {
    t.step({
      caption: { key: 'rev.range-bad', params: { left, right, last: n - 1 } },
      annotations: { container: 'error' },
    });
    return order(t.model).map((id) => valueOf(t, id));
  }
  if (left === right) {
    t.step({ caption: { key: 'rev.between.one', params: { left } } });
    return order(t.model).map((id) => valueOf(t, id));
  }

  // Walk to the part: before is the node just before it (null when it starts at the head).
  let before: At = null;
  let first: At = t.model.head;
  if (left === 0) {
    t.step({
      line: 'between-start',
      caption: { key: 'rev.between.at-head', params: { first: valueOf(t, first) } },
      annotations: look({ first }, { [first!]: 'active' }),
    });
  }
  for (let i = 0; i < left; i++) {
    before = first;
    first = nextOf(t, first);
    t.count('reads');
    t.step({
      line: 'between-walk',
      caption: {
        key: 'rev.between.walk',
        params: { before: valueOf(t, before), first: valueOf(t, first) },
      },
      annotations: look({ before, first }, { [first!]: 'active' }),
    });
  }
  const part = run(t, first, right - left + 1);
  const after = nextOf(t, part.at(-1)!);
  t.count('reads');
  t.step({
    line: 'between-after',
    caption: {
      key: after === null ? 'rev.between.after-end' : 'rev.between.after',
      params: { after: valueOf(t, after), count: part.length },
    },
    annotations: look({ before, first, after }, all(part, 'visited')),
  });

  const front = flipLinks(t, {
    first: first!,
    prev: after,
    stop: after,
    pointers: { before, after: after ?? NULL_ID },
    firstFlip: 'rev.flip.first',
  })!;
  stitch(t, {
    before,
    front,
    lines: { stitch: 'between-stitch', head: 'between-head' },
    pointers: { before, after },
    highlight: all(part, 'found'),
  });
  t.update(tidied);
  t.step({
    caption: { key: 'rev.between.done', params: { count: part.length } },
    annotations: look({}, all(part, 'found')),
  });
  return order(t.model).map((id) => valueOf(t, id));
}

/** Points `before` (or head, when there's no node before) at the reversed part's new front. */
function stitch(
  t: ListTracer,
  options: {
    before: At;
    front: string;
    lines: { stitch: string; head: string };
    pointers: Readonly<Record<string, At>>;
    highlight: Readonly<Record<string, ElementState>>;
    meta?: Readonly<Record<string, number>>;
  },
) {
  const { before, front, lines } = options;
  if (before === null) t.update((list) => ({ ...list, head: front }));
  else t.update((list) => ({ ...list, nodes: relinked(list, before, front) }));
  t.count('writes');
  t.step({
    line: before === null ? lines.head : lines.stitch,
    caption:
      before === null
        ? { key: 'rev.stitch.head', params: { front: valueOf(t, front) } }
        : {
            key: 'rev.stitch',
            params: { before: valueOf(t, before), front: valueOf(t, front) },
          },
    annotations: {
      ...look(options.pointers, options.highlight, options.meta),
      ...(before === null ? {} : { edges: { [nextEdgeId(before)]: 'active' } }),
    },
  });
}

const relinked = (list: ListModel, id: string, next: string) =>
  list.nodes.map((node) => (node.id === id ? { ...node, next } : node));

/** Reverses each run of k nodes; fewer than k at the end stay as they are. */
export function reverseGroups(t: ListTracer, k: number): string[] {
  const meta = { k };
  if (t.model.head === null) {
    t.step({ caption: { key: 'rev.empty' }, annotations: look({}, {}, meta) });
    return [];
  }
  if (k < 2) {
    t.step({ caption: { key: 'rev.groups.one' }, annotations: look({}, {}, meta) });
    return order(t.model).map((id) => valueOf(t, id));
  }
  let before: At = null;
  let start: At = t.model.head;
  for (;;) {
    const group = run(t, start, k);
    t.count('reads');
    if (group.length < k) {
      t.step({
        line: 'groups-short',
        caption:
          group.length === 0
            ? { key: 'rev.groups.done-none', params: { k } }
            : { key: 'rev.groups.done', params: { k } },
        annotations: look({ start }, {}, meta),
      });
      break;
    }
    const after = nextOf(t, group.at(-1)!);
    t.step({
      line: 'groups-count',
      caption: {
        key: after === null ? 'rev.groups.count-end' : 'rev.groups.count',
        params: { k, start: valueOf(t, start), after: valueOf(t, after) },
      },
      annotations: look({ before, start, after }, all(group, 'visited'), meta),
    });
    const front = flipLinks(t, {
      first: start!,
      prev: after,
      stop: after,
      pointers: { before, after: after ?? NULL_ID },
      brief: true,
      firstFlip: 'rev.flip.first',
      meta,
    })!;
    stitch(t, {
      before,
      front,
      lines: { stitch: 'groups-stitch', head: 'groups-head' },
      pointers: { before, after },
      highlight: all(group, 'found'),
      meta,
    });
    // The group's first node is now its last: the next group hangs off it.
    before = start;
    start = after;
    t.update(tidied);
    t.step({
      line: 'groups-next',
      caption: {
        key: start === null ? 'rev.groups.next-end' : 'rev.groups.next',
        params: { before: valueOf(t, before), start: valueOf(t, start) },
      },
      annotations: look({ before, start }, all(group, 'found'), meta),
    });
  }
  return order(t.model).map((id) => valueOf(t, id));
}

/**
 * Whether the values read the same both ways. Finds the middle with fast and slow pointers,
 * reverses from there to the end, then compares the two halves from their outer ends inwards.
 */
export function palindrome(t: ListTracer): boolean {
  const head = t.model.head;
  if (head === null || nextOf(t, head) === null) {
    t.step({ caption: { key: 'rev.pal.short' } });
    return true;
  }
  let slow: At = head;
  let fast: At = head;
  t.step({
    line: 'pal-start',
    caption: { key: 'rev.pal.start' },
    annotations: look({ slow, fast }),
  });
  while (fast !== null && nextOf(t, fast) !== null) {
    slow = nextOf(t, slow);
    fast = nextOf(t, nextOf(t, fast));
    t.count('reads');
    t.count('reads');
    t.count('reads');
    t.step({
      line: 'pal-move',
      caption: {
        key: fast === null ? 'fast.move-off' : 'fast.move',
        params: { slow: valueOf(t, slow), fast: valueOf(t, fast) },
      },
      annotations: look({ slow, fast }, { [slow!]: 'active' }),
    });
  }
  const half = run(t, slow, Number.MAX_SAFE_INTEGER);
  t.step({
    line: 'pal-reverse',
    caption: { key: 'rev.pal.half', params: { slow: valueOf(t, slow) } },
    annotations: look({ slow }, all(half, 'visited')),
  });
  const tail = flipLinks(t, { first: slow!, brief: true })!;

  let left: At = head;
  let right: At = tail;
  const matched: Record<string, ElementState> = {};
  while (right !== null) {
    t.count('comparisons');
    const same = valueOf(t, left) === valueOf(t, right);
    if (!same) {
      t.step({
        line: 'pal-false',
        caption: {
          key: 'rev.pal.differ',
          params: { left: valueOf(t, left), right: valueOf(t, right) },
        },
        annotations: look({ left, right }, { ...matched, [left!]: 'error', [right]: 'error' }),
      });
      return false;
    }
    matched[left!] = 'found';
    matched[right] = 'found';
    t.step({
      line: 'pal-compare',
      caption:
        left === right
          ? { key: 'rev.pal.meet', params: { value: valueOf(t, left) } }
          : { key: 'rev.pal.same', params: { value: valueOf(t, left) } },
      annotations: look({ left, right }, { ...matched }),
    });
    left = nextOf(t, left);
    right = nextOf(t, right);
    t.count('reads');
    t.count('reads');
  }
  t.step({
    line: 'pal-true',
    caption: { key: 'rev.pal.true' },
    annotations: look({}, { ...matched }),
  });
  return true;
}

export type ReversalOperation =
  | { type: 'reverseBetween'; left: number; right: number }
  | { type: 'reverseGroups'; k: number }
  | { type: 'palindrome' };

/** Runs one list-reversal operation: the trace to play, and the list to continue from. */
export function traceReversal(
  model: ListModel,
  operation: ReversalOperation,
): { trace: Trace<unknown>; model: ListModel } {
  return runTrace(
    {
      operation: `list-reversal.${operation.type}`,
      model,
      toScene: listToScene,
      describe: describeList,
    },
    (t): unknown => {
      switch (operation.type) {
        case 'reverseBetween':
          return reverseBetween(t, operation.left, operation.right);
        case 'reverseGroups':
          return reverseGroups(t, operation.k);
        case 'palindrome':
          return palindrome(t);
      }
    },
  );
}
