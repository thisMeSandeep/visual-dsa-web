/**
 * Fast and slow pointers (docs/patterns.md PT-6): two pointers walk a linked list, slow one node
 * at a time and fast two. When fast reaches the end, slow is halfway; if the list loops, fast
 * can't reach an end and laps round to meet slow. O(n) time and O(1) space, where a set of seen
 * nodes would take O(n).
 *
 * - middle of a list: slow stops on the middle (the second of two, for an even count),
 * - detect a cycle: fast reaches null (no cycle) or meets slow (a cycle),
 * - where the cycle starts: after they meet, slow goes back to the head and both move one node
 *   at a time; they meet again at the start of the cycle.
 *
 * Code line ids (fast-slow-pointers sample): mid-start, mid-move, mid-done (middle); cycle-start,
 * cycle-move, cycle-none, cycle-meet (hasCycle); find-start, find-move, find-none, find-meet,
 * find-reset, find-step, find-found (cycleStart).
 * Caption keys: the `fast.*` keys in content/captions.ts.
 */
import { runTrace, type Tracer } from '../../core/tracer';
import type { ElementState, Trace } from '../../core/types';
import {
  createList,
  describeList,
  listToScene,
  loopTarget,
  nodeById,
  NULL_ID,
  type ListAnnotations,
  type ListModel,
} from '../../structures/linked-list';

/** A singly linked list of `values`, its last node pointing back at index `loopTo`, if given. */
export const createLoopList = (values: readonly string[] = [], loopTo?: number): ListModel =>
  createList(values, loopTo === undefined ? {} : { loopTo });

type ListTracer = Tracer<ListModel, ListAnnotations>;
type At = string | null;

const valueOf = (t: ListTracer, id: At) => (id === null ? 'null' : nodeById(t.model, id)!.value);
const nextOf = (t: ListTracer, id: At): At => (id === null ? null : nodeById(t.model, id)!.next);

/** The pointers and the nodes picked out this step. */
function look(
  pointers: Readonly<Record<string, At>>,
  highlight: Readonly<Record<string, ElementState>> = {},
): ListAnnotations {
  return {
    pointers: Object.fromEntries(
      Object.entries(pointers).map(([label, id]) => [label, id ?? NULL_ID]),
    ),
    highlight,
  };
}

/** Line ids for the meeting phase, shared by hasCycle and cycleStart. */
type MeetLines = { start: string; move: string; none: string; meet: string };

/**
 * Moves slow one node and fast two until fast reaches the end (null: no cycle) or they meet.
 * Where they met, or null.
 */
function meet(t: ListTracer, lines: MeetLines): At {
  let slow: At = t.model.head;
  let fast: At = t.model.head;
  t.step({
    line: lines.start,
    caption: { key: 'fast.cycle.start' },
    annotations: look({ slow, fast }),
  });
  for (;;) {
    t.count('reads');
    if (fast === null || nextOf(t, fast) === null) {
      t.step({
        line: lines.none,
        caption: { key: 'fast.cycle.none' },
        annotations: look({ slow, fast: fast === null ? null : nextOf(t, fast) }),
      });
      return null;
    }
    slow = nextOf(t, slow);
    fast = nextOf(t, nextOf(t, fast));
    t.count('reads');
    t.count('reads');
    t.count('comparisons');
    if (slow === fast) {
      t.step({
        line: lines.meet,
        caption: { key: 'fast.cycle.meet', params: { value: valueOf(t, slow) } },
        vars: { slow: valueOf(t, slow), fast: valueOf(t, fast) },
        annotations: look({ slow, fast }, { [slow!]: 'found' }),
      });
      return slow;
    }
    t.step({
      line: lines.move,
      caption: {
        key: fast === null ? 'fast.move-off' : 'fast.move',
        params: { slow: valueOf(t, slow), fast: valueOf(t, fast) },
      },
      vars: { slow: valueOf(t, slow), fast: valueOf(t, fast) },
      annotations: look({ slow, fast }, slow === null ? {} : { [slow]: 'active' }),
    });
  }
}

/** The middle node's id: the second of the two middle nodes when the count is even. */
export function middle(t: ListTracer): At {
  const head = t.model.head;
  if (head === null) {
    t.step({ caption: { key: 'fast.empty' } });
    return null;
  }
  if (loopTarget(t.model)) {
    t.step({ caption: { key: 'fast.middle.cycle' } });
    return null;
  }
  let slow: At = head;
  let fast: At = head;
  t.step({
    line: 'mid-start',
    caption: { key: 'fast.middle.start' },
    annotations: look({ slow, fast }, { [head]: 'active' }),
  });
  while (fast !== null && nextOf(t, fast) !== null) {
    slow = nextOf(t, slow);
    fast = nextOf(t, nextOf(t, fast));
    t.count('reads');
    t.count('reads');
    t.count('reads');
    t.step({
      line: 'mid-move',
      caption: {
        key: fast === null ? 'fast.move-off' : 'fast.move',
        params: { slow: valueOf(t, slow), fast: valueOf(t, fast) },
      },
      vars: { slow: valueOf(t, slow), fast: valueOf(t, fast) },
      annotations: look({ slow, fast }, { [slow!]: 'active' }),
    });
  }
  t.step({
    line: 'mid-done',
    caption: {
      key: fast === null ? 'fast.middle.even' : 'fast.middle.odd',
      params: { value: valueOf(t, slow) },
    },
    annotations: look({ slow, fast }, { [slow!]: 'found' }),
  });
  return slow;
}

/** Whether following next from the head ever comes back round. */
export function hasCycle(t: ListTracer): boolean {
  if (t.model.head === null) {
    t.step({ caption: { key: 'fast.empty' } });
    return false;
  }
  return (
    meet(t, {
      start: 'cycle-start',
      move: 'cycle-move',
      none: 'cycle-none',
      meet: 'cycle-meet',
    }) !== null
  );
}

/**
 * The node where the cycle starts, or null when there's no cycle. Once slow and fast meet, slow
 * goes back to the head; moving both one node at a time, they meet again at the start, because
 * the head and the meeting point are the same number of steps from it (counting whole laps).
 */
export function cycleStart(t: ListTracer): At {
  if (t.model.head === null) {
    t.step({ caption: { key: 'fast.empty' } });
    return null;
  }
  const met = meet(t, {
    start: 'find-start',
    move: 'find-move',
    none: 'find-none',
    meet: 'find-meet',
  });
  if (met === null) return null;
  let slow: At = t.model.head;
  let fast: At = met;
  t.step({
    line: 'find-reset',
    caption: { key: 'fast.start.reset', params: { value: valueOf(t, fast) } },
    annotations: look({ slow, fast }, slow === fast ? {} : { [fast!]: 'visited' }),
  });
  while (slow !== fast) {
    slow = nextOf(t, slow);
    fast = nextOf(t, fast);
    t.count('reads');
    t.count('reads');
    t.count('comparisons');
    if (slow === fast) break;
    t.step({
      line: 'find-step',
      caption: {
        key: 'fast.start.step',
        params: { slow: valueOf(t, slow), fast: valueOf(t, fast) },
      },
      vars: { slow: valueOf(t, slow), fast: valueOf(t, fast) },
      annotations: look({ slow, fast }, { [slow!]: 'active' }),
    });
  }
  t.step({
    line: 'find-found',
    caption: { key: 'fast.start.found', params: { value: valueOf(t, slow) } },
    annotations: look({ slow, fast }, { [slow!]: 'found' }),
  });
  return slow;
}

export type FastSlowOperation =
  | { type: 'middle' }
  | { type: 'hasCycle' }
  | { type: 'cycleStart' }
  /** A loop index past the end, typed in the sandbox: one step that says so. */
  | { type: 'badLoop'; loop: number };

/** Runs one fast-and-slow operation: the trace to play, and the model to continue from. */
export function traceFastSlow(
  model: ListModel,
  operation: FastSlowOperation,
): { trace: Trace<unknown>; model: ListModel } {
  return runTrace(
    {
      operation: `fast-slow-pointers.${operation.type}`,
      model,
      toScene: listToScene,
      describe: describeList,
    },
    (t): unknown => {
      switch (operation.type) {
        case 'middle':
          return middle(t);
        case 'hasCycle':
          return hasCycle(t);
        case 'cycleStart':
          return cycleStart(t);
        case 'badLoop':
          t.step({
            caption: {
              key: 'fast.loop-bad',
              params: { loop: operation.loop, last: Math.max(t.model.nodes.length - 1, 0) },
            },
            annotations: { container: 'error' },
          });
          return undefined;
      }
    },
  );
}
