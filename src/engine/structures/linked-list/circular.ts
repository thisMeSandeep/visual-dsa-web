/**
 * Circular linked list operations with tracing (ALGORITHM-CATALOG L4). There's no null at the
 * end: the tail's next is the head, so every change at either end re-aims the tail's next too,
 * and a walk stops when it gets back to the head. Code line ids must match the `@line` markers
 * in the topic's code samples.
 *
 * Code line ids used: circ-create, circ-self, circ-link, circ-close, circ-head, circ-tail
 * (inserts); circ-walk, circ-found, circ-missing, circ-unlink (delete and search); circ-visit,
 * circ-back (traverse); circ-serve, circ-rotate (rotate). Caption keys: the `circ.*` keys in
 * content/captions.ts, plus some `list.*` ones.
 */
import { runTrace } from '../../core/tracer';
import type { ElementState, Trace } from '../../core/types';
import { describeList } from './describe';
import {
  nodeById,
  order,
  tidied,
  withNewNode,
  withNode,
  without,
  type ListModel,
  type ListNode,
} from './model';
import type { ListTracer } from './operations';
import { listToScene, nextEdgeId } from './to-scene';

const valueOf = (t: ListTracer, id: string | null) => nodeById(t.model, id)?.value ?? 'null';

/** A new raised node for `value` at row position `at`, with its "new node" step. */
function create(t: ListTracer, value: string, at: number): ListNode {
  const [node, next] = withNewNode(t.model, value, at);
  t.update(() => next);
  t.count('writes');
  t.step({
    line: 'circ-create',
    caption: { key: 'list.create', params: { value } },
    annotations: { highlight: { [node.id]: 'new' } },
  });
  return node;
}

/** The first node of an empty list points at itself: it's both head and tail. */
function first(t: ListTracer, node: ListNode): void {
  t.update((list) =>
    tidied({ ...withNode(list, node.id, { next: node.id }), head: node.id, tail: node.id }),
  );
  t.count('writes', 2);
  t.step({
    line: 'circ-self',
    caption: { key: 'circ.first', params: { value: node.value } },
    annotations: { highlight: { [node.id]: 'new' }, edges: { [nextEdgeId(node.id)]: 'active' } },
  });
}

/** Adds `value` at the head or the tail. Either way the new node joins the circle between them. */
function insert(t: ListTracer, value: string, end: 'head' | 'tail'): void {
  const node = create(t, value, end === 'head' ? 0 : t.model.nodes.length);
  const head = t.model.head;
  const tail = t.model.tail;
  if (head === null || tail === null) {
    first(t, node);
    return;
  }

  t.update((list) => withNode(list, node.id, { next: head }));
  t.count('writes');
  t.step({
    line: 'circ-link',
    caption: { key: 'circ.link', params: { head: valueOf(t, head) } },
    annotations: { highlight: { [node.id]: 'new' }, edges: { [nextEdgeId(node.id)]: 'active' } },
  });

  t.update((list) => withNode(list, tail, { next: node.id }));
  t.count('writes');
  t.step({
    line: 'circ-close',
    caption: { key: `circ.close.${end}`, params: { tail: valueOf(t, tail) } },
    annotations: { highlight: { [node.id]: 'new' }, edges: { [nextEdgeId(tail)]: 'active' } },
  });

  t.update((list) =>
    tidied(end === 'head' ? { ...list, head: node.id } : { ...list, tail: node.id }),
  );
  t.count('writes');
  t.step({
    line: end === 'head' ? 'circ-head' : 'circ-tail',
    caption: { key: `circ.${end}.moved` },
    annotations: { highlight: { [node.id]: 'new' } },
  });
}

/**
 * Walks once round the circle from the head looking for `value`, a step per node, with `prev`
 * one behind (starting at the tail, the head's "previous"). Returns the node and its prev.
 */
function find(t: ListTracer, value: string): { cur: ListNode; prev: string } | undefined {
  const visited: Record<string, ElementState> = {};
  let prev = t.model.tail!;
  for (const id of order(t.model)) {
    const node = nodeById(t.model, id)!;
    t.count('comparisons');
    t.count('reads');
    if (node.value === value) {
      t.step({
        line: 'circ-found',
        caption: { key: 'list.search.found', params: { value } },
        annotations: { highlight: { ...visited, [id]: 'found' }, pointers: { cur: id } },
      });
      return { cur: node, prev };
    }
    t.step({
      line: 'circ-walk',
      caption: { key: 'list.search.compare', params: { value, current: node.value } },
      annotations: { highlight: { ...visited, [id]: 'active' }, pointers: { cur: id } },
    });
    visited[id] = 'visited';
    prev = id;
  }
  return undefined;
}

export function search(t: ListTracer, value: string): string | undefined {
  if (t.model.head === null) {
    t.step({ line: 'circ-missing', caption: { key: 'list.search.empty', params: { value } } });
    return undefined;
  }
  const found = find(t, value);
  if (!found) {
    t.step({
      line: 'circ-missing',
      caption: { key: 'circ.search.missing', params: { value, head: valueOf(t, t.model.head) } },
      annotations: { allNodes: 'visited', pointers: { cur: t.model.head } },
    });
  }
  return found?.cur.value;
}

export function remove(t: ListTracer, value: string): void {
  if (t.model.head === null) {
    t.fail(
      'list.not-found',
      { key: 'list.delete.empty', params: { value } },
      { line: 'circ-missing', annotations: { container: 'error' } },
    );
    return;
  }
  const found = find(t, value);
  if (!found) {
    t.fail(
      'list.not-found',
      { key: 'list.delete.not-found', params: { value } },
      { line: 'circ-missing', annotations: { allNodes: 'visited', container: 'error' } },
    );
    return;
  }

  const { cur, prev } = found;
  const next = cur.next!;
  if (next === cur.id) {
    // The only node: the list is empty now.
    t.update((list) => ({ ...without(list, cur.id), head: null, tail: null }));
    t.count('writes', 2);
    t.step({ line: 'circ-unlink', caption: { key: 'list.delete.only', params: { value } } });
    return;
  }

  const isHead = t.model.head === cur.id;
  const isTail = t.model.tail === cur.id;
  // prev's next skips it; head or tail moves off it if it was either.
  t.update((list) => ({
    ...withNode(withNode(list, prev, { next }), cur.id, { raised: true }),
    head: isHead ? next : list.head,
    tail: isTail ? prev : list.tail,
  }));
  t.count('writes', isHead || isTail ? 2 : 1);
  t.step({
    line: 'circ-unlink',
    caption: {
      key: isHead ? 'circ.delete.head' : isTail ? 'circ.delete.tail' : 'circ.delete.middle',
      params: { value, prev: valueOf(t, prev), next: valueOf(t, next) },
    },
    annotations: {
      highlight: { [cur.id]: 'dimmed' },
      edges: { [nextEdgeId(prev)]: 'active' },
      pointers: { prev, cur: cur.id },
    },
  });

  t.update((list) => tidied(without(list, cur.id)));
  t.step({ caption: { key: 'list.delete.freed', params: { value } } });
}

/** Visits every node once: start at the head, follow next, and stop on getting back to it. */
export function traverse(t: ListTracer): void {
  if (t.model.head === null) {
    t.step({ caption: { key: 'list.traverse.empty' } });
    return;
  }
  const visited: Record<string, ElementState> = {};
  for (const id of order(t.model)) {
    t.count('reads');
    t.step({
      line: 'circ-visit',
      caption: { key: 'list.visit', params: { value: valueOf(t, id) } },
      annotations: { highlight: { ...visited, [id]: 'active' }, pointers: { cur: id } },
    });
    visited[id] = 'visited';
  }
  t.count('comparisons');
  t.step({
    line: 'circ-back',
    caption: { key: 'circ.traverse.back', params: { value: valueOf(t, t.model.head) } },
    annotations: { allNodes: 'visited', pointers: { cur: t.model.head } },
  });
}

/**
 * Round-robin: serve the head, then move on, so it's the next node's turn and the one just
 * served waits at the back. Only head and tail move; the circle stays as it is.
 */
export function rotate(t: ListTracer): string | undefined {
  const head = t.model.head;
  if (head === null) {
    t.step({ caption: { key: 'circ.rotate.empty' } });
    return undefined;
  }
  const served = valueOf(t, head);
  t.count('reads');
  t.step({
    line: 'circ-serve',
    caption: { key: 'circ.serve', params: { value: served } },
    annotations: { highlight: { [head]: 'found' } },
  });
  const next = nodeById(t.model, head)!.next!;
  t.update((list) => tidied({ ...list, head: next, tail: head }));
  t.count('writes', 2);
  t.step({
    line: 'circ-rotate',
    caption: { key: 'circ.rotated', params: { value: served, next: valueOf(t, next) } },
    annotations: { highlight: { [next]: 'active' } },
  });
  return served;
}

export type CircularOperation =
  | { type: 'insertHead'; value: string }
  | { type: 'insertTail'; value: string }
  | { type: 'delete'; value: string }
  | { type: 'search'; value: string }
  | { type: 'traverse' }
  | { type: 'rotate' };

/** Runs one operation on a circular list: the trace to play, and the list to continue from. */
export function traceCircular(
  model: ListModel,
  operation: CircularOperation,
): { trace: Trace<string | undefined>; model: ListModel } {
  return runTrace(
    {
      operation: `circular.${operation.type}`,
      model,
      toScene: listToScene,
      describe: describeList,
    },
    (t): string | undefined => {
      switch (operation.type) {
        case 'insertHead':
          insert(t, operation.value, 'head');
          return undefined;
        case 'insertTail':
          insert(t, operation.value, 'tail');
          return undefined;
        case 'delete':
          remove(t, operation.value);
          return undefined;
        case 'search':
          return search(t, operation.value);
        case 'traverse':
          traverse(t);
          return undefined;
        case 'rotate':
          return rotate(t);
      }
    },
  );
}
