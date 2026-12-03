/**
 * Binary search tree operations with tracing (ALGORITHM-CATALOG T2). Each walk takes one step
 * per node it compares, so the path down the tree shows: nodes passed are visited, the one being
 * compared is active, and a search that runs off the tree shows a dashed node where the value
 * would have been.
 *
 * Code line ids used: bst-found, bst-left, bst-right, bst-missing (search); ins-root, ins-left,
 * ins-right, ins-duplicate, ins-link (insert); min-empty, min-walk, min-found and the max-*
 * equivalents (min, max); del-left, del-right, del-missing, del-found, del-succ, del-copy,
 * del-unlink (delete). Caption keys: the `bst.*` keys in content/captions.ts.
 */
import { config } from '@/config';

import type { ElementState } from '../../core/types';
import {
  childOn,
  compareValues,
  nodeById,
  withLeaf,
  withNode,
  withReplaced,
  type Side,
  type TreeModel,
  type TreeNode,
} from './model';
import type { TreeAnnotations } from './to-scene';
import { valueOf, type TreeTracer } from './traversals';

const { maxItems } = config.engine;

type Walk = {
  /** The node holding the value, if there is one. */
  found?: TreeNode;
  /** The last node passed, and the side the value would be on (where it belongs if missing). */
  parent: TreeNode | undefined;
  side: Side;
  path: string[];
};

/** Nodes on the path so far visited, edges down it visited, `current` (if any) active. */
function onPath(
  path: readonly string[],
  current?: string,
  state: ElementState = 'active',
): TreeAnnotations {
  const highlight: Record<string, ElementState> = {};
  const edges: Record<string, ElementState> = {};
  for (const id of path) {
    highlight[id] = 'visited';
    edges[id] = 'visited';
  }
  if (current) {
    highlight[current] = state;
    edges[current] = 'active';
  }
  return { highlight, edges, pointers: { cur: current ?? null } };
}

/**
 * Walks down from the root comparing `value`: a step per node, saying which way it goes. Stops
 * at the node holding it (no step: the caller says what it found) or at an empty child.
 */
function walk(
  t: TreeTracer,
  value: string,
  lines: { left: string; right: string },
  key: string,
): Walk {
  const path: string[] = [];
  let parent: TreeNode | undefined;
  let side: Side = 0;
  let node = nodeById(t.model, t.model.root);
  while (node) {
    t.count('comparisons');
    t.count('reads');
    const order = compareValues(value, node.value);
    if (order === 0) return { found: node, parent, side, path };
    side = order < 0 ? 0 : 1;
    const next = childOn(node, side);
    t.step({
      line: side === 0 ? lines.left : lines.right,
      caption: {
        key: `${key}.${side === 0 ? 'left' : 'right'}${next === null ? '.end' : ''}`,
        params: { value, current: node.value },
      },
      annotations: onPath(path, node.id),
      vars: { value, cur: node.value },
    });
    path.push(node.id);
    parent = node;
    node = nodeById(t.model, next);
  }
  return { parent, side, path };
}

/** Finds `value`: O(h), one comparison per level. */
export function search(t: TreeTracer, value: string): string | undefined {
  if (t.model.root === null) {
    t.step({ line: 'bst-missing', caption: { key: 'bst.search.empty', params: { value } } });
    return undefined;
  }
  const result = walk(t, value, { left: 'bst-left', right: 'bst-right' }, 'bst.search');
  if (result.found) {
    t.step({
      line: 'bst-found',
      caption: { key: 'bst.search.found', params: { value, steps: result.path.length + 1 } },
      annotations: onPath(result.path, result.found.id, 'found'),
      vars: { value, cur: result.found.value },
    });
    return result.found.value;
  }
  t.step({
    line: 'bst-missing',
    caption: {
      key: 'bst.search.missing',
      params: { value, parent: result.parent!.value, side: result.side === 0 ? 'left' : 'right' },
    },
    annotations: {
      ...onPath(result.path),
      ghost: { parent: result.parent!.id, side: result.side, value, state: 'error' },
    },
    vars: { value, cur: 'null' },
  });
  return undefined;
}

/** Inserts `value` where a search for it ends: O(h). A value already there isn't added again. */
export function insert(t: TreeTracer, value: string): void {
  if (t.model.nodes.length >= maxItems) {
    t.fail(
      'tree.full',
      { key: 'tree.full', params: { value, limit: maxItems } },
      { annotations: { container: 'error' } },
    );
    return;
  }
  if (t.model.root === null) {
    let created: TreeNode;
    t.update((tree) => {
      let next: TreeModel;
      [created, next] = withLeaf(tree, value, null, 0);
      return next;
    });
    t.count('writes');
    t.step({
      line: 'ins-root',
      caption: { key: 'bst.insert.root', params: { value } },
      annotations: { highlight: { [created!.id]: 'new' } },
    });
    return;
  }

  const result = walk(t, value, { left: 'ins-left', right: 'ins-right' }, 'bst.insert');
  if (result.found) {
    t.step({
      line: 'ins-duplicate',
      caption: { key: 'bst.insert.duplicate', params: { value } },
      annotations: onPath(result.path, result.found.id, 'found'),
    });
    return;
  }
  const parent = result.parent!;
  let created: TreeNode;
  t.update((tree) => {
    let next: TreeModel;
    [created, next] = withLeaf(tree, value, parent.id, result.side);
    return next;
  });
  t.count('writes');
  t.step({
    line: 'ins-link',
    caption: {
      key: 'bst.insert.linked',
      params: { value, parent: parent.value, side: result.side === 0 ? 'left' : 'right' },
    },
    annotations: {
      ...onPath(result.path),
      highlight: { ...onPath(result.path).highlight, [created!.id]: 'new' },
      edges: { ...onPath(result.path).edges, [created!.id]: 'new' },
    },
  });
}

/** The smallest (leftmost) or largest (rightmost) value: walk one way until there's no child. */
export function extreme(t: TreeTracer, which: 'min' | 'max'): string | undefined {
  const side: Side = which === 'min' ? 0 : 1;
  let node = nodeById(t.model, t.model.root);
  if (!node) {
    t.step({ line: `${which}-empty`, caption: { key: `bst.${which}.empty` } });
    return undefined;
  }
  const path: string[] = [];
  for (let next = childOn(node, side); next !== null; next = childOn(node, side)) {
    t.count('reads');
    t.step({
      line: `${which}-walk`,
      caption: {
        key: `bst.${which}.walk`,
        params: { current: node.value, next: valueOf(t, next) },
      },
      annotations: onPath(path, node.id),
    });
    path.push(node.id);
    node = nodeById(t.model, next)!;
  }
  t.count('reads');
  t.step({
    line: `${which}-found`,
    caption: { key: `bst.${which}.found`, params: { value: node.value } },
    annotations: onPath(path, node.id, 'found'),
  });
  return node.value;
}

/**
 * Deletes `value`. A leaf just goes; a node with one child is replaced by it; a node with two
 * children takes its in-order successor's value (the smallest in its right subtree), and the
 * successor, which has no left child, is removed instead.
 */
export function remove(t: TreeTracer, value: string): void {
  if (t.model.root === null) {
    t.fail(
      'bst.not-found',
      { key: 'bst.delete.empty', params: { value } },
      { line: 'del-missing', annotations: { container: 'error' } },
    );
    return;
  }
  const result = walk(t, value, { left: 'del-left', right: 'del-right' }, 'bst.delete');
  const target = result.found;
  if (!target) {
    t.fail(
      'bst.not-found',
      { key: 'bst.delete.missing', params: { value } },
      {
        line: 'del-missing',
        annotations: {
          ...onPath(result.path),
          ghost: { parent: result.parent!.id, side: result.side, value, state: 'error' },
          container: 'error',
        },
      },
    );
    return;
  }

  const children = [target.left, target.right].filter((id): id is string => id !== null);
  t.step({
    line: 'del-found',
    caption: {
      key: `bst.delete.found.${children.length}`,
      params: { value, child: valueOf(t, children[0] ?? null) },
    },
    annotations: onPath(result.path, target.id),
  });

  if (children.length < 2) {
    unlink(t, target, result.path, value);
    return;
  }

  // Two children: walk to the in-order successor, the leftmost node of the right subtree.
  const path = [...result.path, target.id];
  let succ = nodeById(t.model, target.right)!;
  const succPath: string[] = [];
  const marks = () => ({
    ...onPath(path),
    highlight: {
      ...onPath(path).highlight,
      [target.id]: 'active' as const,
      ...Object.fromEntries(succPath.map((id) => [id, 'visited' as const])),
      [succ.id]: 'active' as const,
    },
    pointers: { cur: target.id, succ: succ.id },
  });
  t.count('reads');
  t.step({
    line: 'del-succ',
    caption: { key: 'bst.delete.succ.start', params: { value, right: succ.value } },
    annotations: marks(),
  });
  while (succ.left !== null) {
    succPath.push(succ.id);
    succ = nodeById(t.model, succ.left)!;
    t.count('reads');
    t.step({
      line: 'del-succ',
      caption: { key: 'bst.delete.succ.left', params: { succ: succ.value } },
      annotations: marks(),
    });
  }

  const succValue = succ.value;
  const successor = succ;
  t.update((tree) => withNode(tree, target.id, { value: succValue }));
  t.count('writes');
  t.step({
    line: 'del-copy',
    caption: { key: 'bst.delete.copy', params: { value, succ: succValue } },
    annotations: {
      highlight: { [target.id]: 'new', [successor.id]: 'dimmed' },
      pointers: { succ: successor.id },
    },
  });
  unlink(t, successor, [], succValue, true);
}

/** Takes out a node with at most one child: its child (or nothing) takes its place. */
function unlink(
  t: TreeTracer,
  node: TreeNode,
  path: readonly string[],
  value: string,
  successor = false,
) {
  const child = node.left ?? node.right;
  const parentValue = (() => {
    for (const other of t.model.nodes) {
      if (other.left === node.id || other.right === node.id) return other.value;
    }
    return undefined;
  })();
  t.update((tree) => withReplaced(tree, node.id, child));
  t.count('writes');
  const key = successor
    ? child === null
      ? 'bst.delete.succ.removed'
      : 'bst.delete.succ.child'
    : child === null
      ? 'bst.delete.leaf'
      : parentValue === undefined
        ? 'bst.delete.child.root'
        : 'bst.delete.child';
  t.step({
    line: 'del-unlink',
    caption: { key, params: { value, child: valueOf(t, child), parent: parentValue ?? 'root' } },
    annotations: {
      ...onPath(path.filter((id) => id !== node.id)),
      ...(child === null ? {} : { highlight: { [child]: 'active' }, edges: { [child]: 'active' } }),
    },
  });
}
