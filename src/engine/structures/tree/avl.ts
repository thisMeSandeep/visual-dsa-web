/**
 * AVL tree operations with tracing (ALGORITHM-CATALOG T4). Insert and delete work as in a binary
 * search tree (bst.ts, the same steps), then walk back up the path, checking each node's balance
 * factor: left subtree height minus right. At +2 or −2 the node is out of balance, and one or
 * two rotations fix it, each its own step, so nodes slide to their new places.
 *
 * Code line ids used, beyond bst.ts's: avl-update (a balance check), avl-ll, avl-lr, avl-rr,
 * avl-rl (an imbalance found, by case), rot-right, rot-left (a rotation). Caption keys: the
 * `avl.*` keys in content/captions.ts.
 */
import type { ElementState } from '../../core/types';
import { insert as bstInsert, remove as bstRemove } from './bst';
import {
  ancestorsOf,
  balanceOf,
  balanceText,
  childOn,
  compareValues,
  height,
  imbalanceAt,
  nodeById,
  rotated,
  type Imbalance,
  type TreeModel,
} from './model';
import type { TreeAnnotations } from './to-scene';
import { valueOf, type TreeTracer } from './traversals';

/** A rotation re-aims three pointers: the old top's, the riser's, and the parent's link. */
// eslint-disable-next-line no-restricted-syntax -- defines the algorithm's write count, not tunable
const ROTATION_WRITES = 3;

/** Levels in a subtree, counting nodes (0 for an empty one): how captions say "how tall". */
const levels = (tree: TreeModel, id: string | null) => height(tree, id) + 1;

function balanceParams(t: TreeTracer, id: string) {
  const node = nodeById(t.model, id)!;
  return {
    value: node.value,
    left: levels(t.model, node.left),
    right: levels(t.model, node.right),
    balance: balanceText(balanceOf(t.model, id)),
  };
}

/** Checked nodes visited, the current one in `state`. */
function checked(
  done: readonly string[],
  current: string,
  state: ElementState = 'active',
): TreeAnnotations {
  return {
    highlight: { ...Object.fromEntries(done.map((id) => [id, 'visited'])), [current]: state },
    pointers: { cur: current },
  };
}

/** Rotates at `id` with a step showing the result: `riser` has moved up into its place. */
function rotate(t: TreeTracer, id: string, direction: 'left' | 'right', key: string): string {
  const node = nodeById(t.model, id)!;
  const riser = childOn(node, direction === 'right' ? 0 : 1)!;
  const params = { value: node.value, child: valueOf(t, riser) };
  t.update((tree) => rotated(tree, id, direction));
  t.count('writes', ROTATION_WRITES);
  t.step({
    line: direction === 'right' ? 'rot-right' : 'rot-left',
    caption: { key, params },
    annotations: { highlight: { [riser]: 'found', [id]: 'active' }, edges: { [id]: 'active' } },
  });
  return riser;
}

/** Fixes the unbalanced node `id`: one rotation for LL and RR, two for LR and RL. */
function fix(t: TreeTracer, id: string, imbalance: Imbalance): string {
  const node = nodeById(t.model, id)!;
  const child = imbalance[0] === 'L' ? node.left! : node.right!;
  t.step({
    line: `avl-${imbalance.toLowerCase()}`,
    caption: {
      key: `avl.unbalanced.${imbalance.toLowerCase()}`,
      params: {
        ...balanceParams(t, id),
        child: valueOf(t, child),
        lean: balanceText(balanceOf(t.model, child)),
      },
    },
    annotations: { highlight: { [id]: 'active', [child]: 'active' }, edges: { [child]: 'active' } },
  });
  switch (imbalance) {
    case 'LL':
      return rotate(t, id, 'right', 'avl.rotate.right');
    case 'RR':
      return rotate(t, id, 'left', 'avl.rotate.left');
    case 'LR':
      rotate(t, child, 'left', 'avl.rotate.left.first');
      return rotate(t, id, 'right', 'avl.rotate.right.then');
    case 'RL':
      rotate(t, child, 'right', 'avl.rotate.right.first');
      return rotate(t, id, 'left', 'avl.rotate.left.then');
  }
}

/**
 * Checks each node in `ids` (bottom up), rebalancing any that's out of balance. After an insert
 * one fix is enough: the subtree is back to its old height, so nothing above it changes. After a
 * delete a fix can shorten the subtree, so the walk goes on to the root.
 */
function retrace(t: TreeTracer, ids: readonly string[], after: 'insert' | 'delete'): void {
  const done: string[] = [];
  for (const id of ids) {
    if (!nodeById(t.model, id)) continue;
    t.count('reads', 2);
    const imbalance = imbalanceAt(t.model, id);
    if (!imbalance) {
      t.step({
        line: 'avl-update',
        caption: { key: 'avl.check', params: balanceParams(t, id) },
        annotations: checked(done, id),
        vars: { balance: balanceText(balanceOf(t.model, id)) },
      });
      done.push(id);
      continue;
    }
    const top = fix(t, id, imbalance);
    if (after === 'insert') {
      t.step({
        caption: { key: 'avl.fixed.insert', params: { value: valueOf(t, top) } },
        annotations: { highlight: { [top]: 'found' } },
      });
      return;
    }
    t.step({
      caption: {
        key: t.model.root === top ? 'avl.fixed.root' : 'avl.fixed.delete',
        params: { value: valueOf(t, top) },
      },
      annotations: { highlight: { [top]: 'found' } },
    });
    done.push(top);
  }
  if (ids.length > 0)
    t.step({ caption: { key: 'avl.balanced' }, annotations: { allNodes: 'visited' } });
}

/** Inserts `value` as a binary search tree would, then rebalances on the way back up. */
export function insert(t: TreeTracer, value: string): void {
  const before = t.model;
  bstInsert(t, value);
  if (t.model === before) return; // a repeat, or full
  const node = t.model.nodes.find((n) => n.value === value)!;
  retrace(t, ancestorsOf(t.model, node.id), 'insert');
}

/**
 * Deletes `value` as a binary search tree would, then rebalances every node above the one that
 * was actually unlinked: the node itself, or its in-order successor when it had two children.
 */
export function remove(t: TreeTracer, value: string): void {
  const above = unlinkedAncestors(t.model, value);
  bstRemove(t, value);
  if (t.failed) return;
  retrace(t, above, 'delete');
}

/** Ids above the node a delete of `value` will unlink, bottom up. Empty if it isn't there. */
function unlinkedAncestors(tree: TreeModel, value: string): string[] {
  let node = nodeById(tree, tree.root);
  while (node && compareValues(value, node.value) !== 0) {
    node = nodeById(tree, compareValues(value, node.value) < 0 ? node.left : node.right);
  }
  if (!node) return [];
  if (node.left !== null && node.right !== null) {
    let succ = nodeById(tree, node.right)!;
    while (succ.left !== null) succ = nodeById(tree, succ.left)!;
    return ancestorsOf(tree, succ.id);
  }
  return ancestorsOf(tree, node.id);
}

/** Every node's balance factor, children before parents (how heights are worked out). */
export function balances(t: TreeTracer): void {
  const order: string[] = [];
  const visit = (id: string | null) => {
    const node = nodeById(t.model, id);
    if (!node || order.includes(node.id)) return;
    visit(node.left);
    visit(node.right);
    order.push(node.id);
  };
  visit(t.model.root);
  if (order.length === 0) {
    t.step({ caption: { key: 'tree.traverse.empty' } });
    return;
  }
  const done: string[] = [];
  for (const id of order) {
    t.count('reads');
    const off = Math.abs(balanceOf(t.model, id)) > 1;
    t.step({
      caption: { key: off ? 'avl.check.off' : 'avl.check', params: balanceParams(t, id) },
      annotations: checked(done, id),
    });
    done.push(id);
  }
  const tilted = order.some((id) => Math.abs(balanceOf(t.model, id)) > 1);
  t.step({
    caption: { key: tilted ? 'avl.balances.off' : 'avl.balances.ok' },
    annotations: { allNodes: 'visited' },
  });
}
