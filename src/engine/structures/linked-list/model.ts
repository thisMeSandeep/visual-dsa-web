/**
 * Linked lists (ALGORITHM-CATALOG L2, L3): nodes joined by pointers, singly (`next` only) or
 * doubly (`next` and `prev`). Plain immutable data plus pure functions; operations.ts changes
 * one pointer per step, the way the code does.
 *
 * `nodes` is the drawing order, left to right. It's separate from the pointers so a step can
 * re-aim an arrow without anything moving (reversing a list flips arrows in place); `tidied`
 * then redraws the row in list order. A `raised` node is drawn above the row while it's being
 * linked in or out.
 *
 * A **circular** list (ALGORITHM-CATALOG L4) is singly linked with no null at the end: the last
 * node's next points back at the head. It always keeps a tail pointer, so both ends are O(1).
 *
 * A list with a **cycle** (docs/patterns.md PT-6) is an ordinary singly linked list whose last
 * node points back at an earlier node (`loopTo`, by index) instead of null: the shape fast and
 * slow pointers detect.
 */
import { config } from '@/config';

export type ListKind = 'singly' | 'doubly';

export type ListNode = Readonly<{
  /** Stable across steps so the canvas can animate this exact node (never reused). */
  id: string;
  value: string;
  next: string | null;
  /** Doubly linked lists only; always null in a singly linked list. */
  prev: string | null;
  raised: boolean;
}>;

export type ListModel = Readonly<{
  kind: ListKind;
  nodes: readonly ListNode[];
  head: string | null;
  /** Null when empty, or when the list keeps no tail pointer. */
  tail: string | null;
  /** Whether the list keeps a tail pointer. Doubly linked lists always do. */
  hasTail: boolean;
  /** The last node's next is the head, not null. */
  circular: boolean;
  /** Next node id number; only ever grows. */
  nextId: number;
}>;

const { maxItems } = config.engine;

export const nodeId = (n: number) => `node-${n}`;

export const nodeById = (list: ListModel, id: string | null): ListNode | undefined =>
  id === null ? undefined : list.nodes.find((node) => node.id === id);

/** Node ids from the head, following next. Stops at a repeat, so it always ends. */
export function order(list: ListModel): string[] {
  const ids: string[] = [];
  let id = list.head;
  while (id !== null && !ids.includes(id) && ids.length < list.nodes.length) {
    ids.push(id);
    id = nodeById(list, id)?.next ?? null;
  }
  return ids;
}

/** Values from head to tail. */
export const values = (list: ListModel): string[] =>
  order(list).map((id) => nodeById(list, id)!.value);

export const size = (list: ListModel) => order(list).length;

/**
 * The node a non-circular list loops back to from its end, if its last node points at an earlier
 * node instead of null.
 */
export function loopTarget(list: ListModel): ListNode | undefined {
  if (list.circular) return undefined;
  const last = nodeById(list, order(list).at(-1) ?? null);
  return last?.next === null ? undefined : nodeById(list, last?.next ?? null);
}

/** The last node, found by following next from the head. */
export const lastNode = (list: ListModel): ListNode | undefined =>
  nodeById(list, order(list).at(-1) ?? null);

/** The first node holding `value`, from the head. */
export const findNode = (list: ListModel, value: string): ListNode | undefined =>
  order(list)
    .map((id) => nodeById(list, id)!)
    .find((node) => node.value === value);

export function createList(
  items: readonly string[] = [],
  options: { kind?: ListKind; hasTail?: boolean; circular?: boolean; loopTo?: number } = {},
): ListModel {
  const circular = options.circular ?? false;
  const kind = circular ? 'singly' : (options.kind ?? 'singly');
  const hasTail = circular || kind === 'doubly' || (options.hasTail ?? false);
  if (items.length > maxItems) {
    throw new RangeError(`A list here holds at most ${maxItems} nodes, got ${items.length}`);
  }
  const { loopTo } = options;
  if (loopTo !== undefined && (loopTo < 0 || loopTo >= items.length)) {
    throw new RangeError(`There is no node at index ${loopTo} to loop back to`);
  }
  const ids = items.map((_, index) => nodeId(index));
  const end = circular ? 0 : loopTo;
  const nodes = items.map((value, index): ListNode => ({
    id: ids[index]!,
    value,
    next: ids[index + 1] ?? (end === undefined ? null : (ids[end] ?? null)),
    prev: kind === 'doubly' ? (ids[index - 1] ?? null) : null,
    raised: false,
  }));
  return {
    kind,
    nodes,
    head: ids[0] ?? null,
    tail: hasTail ? (ids.at(-1) ?? null) : null,
    hasTail,
    circular,
    nextId: items.length,
  };
}

/** The list with node `id` changed. */
export function withNode(
  list: ListModel,
  id: string,
  change: Partial<Omit<ListNode, 'id'>>,
): ListModel {
  return {
    ...list,
    nodes: list.nodes.map((node) => (node.id === id ? { ...node, ...change } : node)),
  };
}

/** A new raised node for `value`, drawn at row position `at`, linked to nothing yet. */
export function withNewNode(list: ListModel, value: string, at: number): [ListNode, ListModel] {
  const node: ListNode = {
    id: nodeId(list.nextId),
    value,
    next: null,
    prev: null,
    raised: true,
  };
  const nodes = [...list.nodes];
  nodes.splice(at, 0, node);
  return [node, { ...list, nodes, nextId: list.nextId + 1 }];
}

/** Drawing position of node `id`. */
export const positionOf = (list: ListModel, id: string) =>
  list.nodes.findIndex((node) => node.id === id);

/** The list without node `id` (it's unreachable: nothing points to it any more). */
export const without = (list: ListModel, id: string): ListModel => ({
  ...list,
  nodes: list.nodes.filter((node) => node.id !== id),
});

/** The row redrawn in list order from the head, nothing raised. */
export function tidied(list: ListModel): ListModel {
  const ids = order(list);
  const linked = ids.map((id) => ({ ...nodeById(list, id)!, raised: false }));
  const loose = list.nodes.filter((node) => !ids.includes(node.id));
  return { ...list, nodes: [...linked, ...loose] };
}
