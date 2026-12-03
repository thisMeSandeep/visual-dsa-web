/**
 * Deque operations with tracing (ALGORITHM-CATALOG L7): the circular buffer of model.ts, open at
 * both ends. Pushing at the front steps the front index back (wrapping from slot 0 to the last
 * slot); popping at the back steps the rear back. Every end operation is O(1).
 *
 * Code line ids used: full, push-front, push-back (pushes); empty, read-front, pop-front,
 * read-back, pop-back (pops); peek-front, peek-back (peeks). Caption keys: the `deque.*` keys in content/captions.ts.
 */
import { runTrace } from '../../core/tracer';
import type { Trace } from '../../core/types';
import { describeQueue } from './describe';
import {
  capacity,
  isEmpty,
  isFull,
  itemId,
  rearSlot,
  tailSlot,
  withDequeued,
  withEnqueued,
  withPoppedBack,
  withPushedFront,
  type QueueModel,
} from './model';
import type { QueueTracer } from './operations';
import { queueToScene } from './to-scene';

type End = 'front' | 'back';

/** Adds `value` at one end, or fails when every slot is taken. */
function push(t: QueueTracer, end: End, value: string): void {
  t.count('comparisons');
  if (isFull(t.model)) {
    t.fail(
      'deque.overflow',
      { key: 'deque.full', params: { value, capacity: capacity(t.model) } },
      { line: 'full', annotations: { rejected: value, container: 'error' } },
    );
    return;
  }
  const id = itemId(t.model.nextId);
  const empty = isEmpty(t.model);
  // Where it lands: in front of the front (wrapping back past slot 0), or after the back.
  const slot =
    end === 'front'
      ? (t.model.head - 1 + capacity(t.model)) % capacity(t.model)
      : tailSlot(t.model);
  const wrapped = !empty && (end === 'front' ? slot === capacity(t.model) - 1 : slot === 0);
  t.update((deque) =>
    end === 'front' ? withPushedFront(deque, value) : withEnqueued(deque, value),
  );
  t.count('writes');
  t.step({
    line: `push-${end}`,
    caption: {
      key: empty ? 'deque.pushed.first' : `deque.pushed.${end}${wrapped ? '.wrap' : ''}`,
      params: { value, slot },
    },
    vars: { head: t.model.head, size: t.model.size },
    annotations: { highlight: { id, state: 'new' } },
  });
}

/** The item at one end: its slot, or undefined when empty. */
const endSlot = (deque: QueueModel, end: End) => (end === 'front' ? deque.head : rearSlot(deque));

/** Reads (and, unless peeking, removes) the item at one end, or fails when empty. */
function take(t: QueueTracer, end: End, remove: boolean): string | undefined {
  t.count('comparisons');
  const slot = isEmpty(t.model) ? undefined : endSlot(t.model, end);
  const item = slot === undefined ? null : t.model.slots[slot];
  if (!item) {
    t.fail(
      'deque.underflow',
      { key: remove ? 'deque.pop.empty' : 'deque.peek.empty', params: { end } },
      { line: 'empty', annotations: { container: 'error' } },
    );
    return undefined;
  }
  t.count('reads');
  t.step({
    line: `${remove ? 'read' : 'peek'}-${end}`,
    caption: {
      key: remove ? `deque.pop.read.${end}` : `deque.peek.${end}`,
      params: { value: item.value },
    },
    vars: { head: t.model.head, [end]: item.value },
    annotations: { highlight: { id: item.id, state: remove ? 'active' : 'found' } },
  });
  if (!remove) return item.value;
  t.update((deque) => (end === 'front' ? withDequeued(deque) : withPoppedBack(deque)));
  t.count('writes');
  t.step({
    line: `pop-${end}`,
    caption: { key: `deque.popped.${end}`, params: { value: item.value } },
    vars: { head: t.model.head, size: t.model.size, returned: item.value },
  });
  return item.value;
}

export type DequeOperation =
  | { type: 'pushFront'; value: string }
  | { type: 'pushBack'; value: string }
  | { type: 'popFront' }
  | { type: 'popBack' }
  | { type: 'peekFront' }
  | { type: 'peekBack' };

/** Runs one operation on `model`: the trace to play, and the deque to continue from. */
export function traceDeque(
  model: QueueModel,
  operation: DequeOperation,
): { trace: Trace<string | undefined>; model: QueueModel } {
  return runTrace(
    { operation: `deque.${operation.type}`, model, toScene: queueToScene, describe: describeQueue },
    (t): string | undefined => {
      switch (operation.type) {
        case 'pushFront':
          push(t, 'front', operation.value);
          return undefined;
        case 'pushBack':
          push(t, 'back', operation.value);
          return undefined;
        case 'popFront':
          return take(t, 'front', true);
        case 'popBack':
          return take(t, 'back', true);
        case 'peekFront':
          return take(t, 'front', false);
        case 'peekBack':
          return take(t, 'back', false);
      }
    },
  );
}
