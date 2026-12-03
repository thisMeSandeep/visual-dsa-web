/**
 * Tree traversals with tracing (ALGORITHM-CATALOG T1), shared by both tree topics. Every visit
 * adds the node to a "visit order" row under the tree; level order also draws its queue, and the
 * iterative in-order its stack. Code line ids must match the `@line` markers in each topic's
 * code samples (ARCHITECTURE §5.3).
 *
 * Code line ids used: pre-visit, pre-right (preorder); in-left, in-visit (inorder); post-left,
 * post-right, post-visit (postorder); level-start, level-dequeue, level-enqueue (levelOrder);
 * iter-push, iter-pop (inorderIterative); add-root, add-find, add-link (add). Caption keys: the
 * `tree.*` keys in content/captions.ts.
 */
import { config } from '@/config';

import type { Tracer } from '../../core/tracer';
import type { ElementState } from '../../core/types';
import {
  isLeaf,
  levelOrderIds,
  longestPath,
  nodeById,
  withLeaf,
  type Side,
  type TreeModel,
  type TreeNode,
} from './model';
import type { RowName, TreeAnnotations } from './to-scene';

export type TreeTracer = Tracer<TreeModel, TreeAnnotations>;

const { maxItems } = config.engine;

export const valueOf = (t: TreeTracer, id: string | null) => nodeById(t.model, id)?.value ?? 'null';

const valueList = (t: TreeTracer, ids: readonly string[]) =>
  ids.map((id) => valueOf(t, id)).join(', ');

/** The visit order so far, with the nodes already visited marked and the current one active. */
class Visits {
  readonly ids: string[] = [];

  constructor(private readonly t: TreeTracer) {}

  add(id: string) {
    this.ids.push(id);
    this.t.count('reads');
  }

  /** Visited nodes in `visited`, `active` on the current one, the rows as given. */
  annotations(
    current: string | null,
    extra: { rows?: Partial<Record<RowName, readonly string[]>>; fresh?: readonly string[] } = {},
    currentState: ElementState = 'active',
  ): TreeAnnotations {
    const highlight: Record<string, ElementState> = {};
    for (const id of this.ids) highlight[id] = 'visited';
    if (current !== null) highlight[current] = currentState;
    return {
      highlight,
      pointers: { cur: current },
      rows: { visited: this.ids, ...extra.rows },
      fresh: [...(extra.fresh ?? []), ...(this.ids.at(-1) === current && current ? [current] : [])],
      ...(current === null ? {} : { edges: { [current]: 'active' } }),
    };
  }

  done(t: TreeTracer, rows: Partial<Record<RowName, readonly string[]>> = {}) {
    t.step({
      caption: { key: 'tree.traverse.done', params: { order: valueList(t, this.ids) } },
      annotations: { allNodes: 'visited', rows: { visited: this.ids, ...rows } },
    });
  }
}

function empty(t: TreeTracer, rows: Partial<Record<RowName, readonly string[]>> = {}): boolean {
  if (t.model.root !== null) return false;
  t.step({
    caption: { key: 'tree.traverse.empty' },
    annotations: { rows: { visited: [], ...rows } },
  });
  return true;
}

export type DepthFirstOrder = 'pre' | 'in' | 'post';

/**
 * Pre-, in- or post-order, recursively. A step when the walk arrives at a node it can't visit
 * yet ("left first"), when it comes back to go right, and at each visit.
 */
export function depthFirst(t: TreeTracer, order: DepthFirstOrder): void {
  const visits = new Visits(t);
  if (empty(t)) return;

  const walk = (node: TreeNode) => {
    const value = node.value;
    const left = nodeById(t.model, node.left);
    const right = nodeById(t.model, node.right);
    const visit = (line: string, key: string) => {
      visits.add(node.id);
      t.step({
        line,
        caption: { key, params: { value } },
        annotations: visits.annotations(node.id),
      });
    };

    if (order === 'pre')
      visit('pre-visit', isLeaf(node) ? 'tree.pre.visit.leaf' : 'tree.pre.visit');
    else if (order === 'in' && left) {
      t.step({
        line: 'in-left',
        caption: { key: 'tree.in.left', params: { value } },
        annotations: visits.annotations(node.id),
      });
    } else if (order === 'post' && !isLeaf(node)) {
      t.step({
        line: 'post-left',
        caption: { key: left ? 'tree.post.left' : 'tree.post.right-only', params: { value } },
        annotations: visits.annotations(node.id),
      });
    }

    if (left) walk(left);
    if (order === 'in') visit('in-visit', left ? 'tree.in.visit' : 'tree.in.visit.no-left');
    if (right) {
      // Coming back up from the left subtree to go right.
      if (left && order !== 'in') {
        t.step({
          line: order === 'pre' ? 'pre-right' : 'post-right',
          caption: { key: 'tree.back.right', params: { value, right: right.value } },
          annotations: visits.annotations(node.id),
        });
      }
      walk(right);
    }
    if (order === 'post') {
      visit('post-visit', isLeaf(node) ? 'tree.post.visit.leaf' : 'tree.post.visit');
    }
  };

  walk(nodeById(t.model, t.model.root)!);
  visits.done(t);
}

/** Level order: a queue holds the nodes waiting their turn, each level left to right. */
export function levelOrder(t: TreeTracer): void {
  const visits = new Visits(t);
  if (empty(t, { queue: [] })) return;

  const queue = [t.model.root!];
  t.count('writes');
  t.step({
    line: 'level-start',
    caption: { key: 'tree.level.start', params: { value: valueOf(t, t.model.root) } },
    annotations: { ...visits.annotations(null, { rows: { queue }, fresh: queue }) },
  });

  while (queue.length > 0) {
    const id = queue.shift()!;
    const node = nodeById(t.model, id)!;
    visits.add(id);
    t.step({
      line: 'level-dequeue',
      caption: { key: 'tree.level.dequeue', params: { value: node.value } },
      annotations: visits.annotations(id, { rows: { queue: [...queue] } }),
    });
    const children = [node.left, node.right].filter((child): child is string => child !== null);
    if (children.length > 0) {
      queue.push(...children);
      t.count('writes', children.length);
      t.step({
        line: 'level-enqueue',
        caption: {
          key: children.length === 2 ? 'tree.level.enqueue.both' : 'tree.level.enqueue.one',
          params: { value: node.value, children: valueList(t, children) },
        },
        annotations: visits.annotations(id, { rows: { queue: [...queue] }, fresh: children }),
      });
    }
  }
  visits.done(t, { queue: [] });
}

/**
 * In-order without recursion: an explicit stack does what the call stack did. Push nodes going
 * left; pop one to visit it, then go right.
 */
export function inorderIterative(t: TreeTracer): void {
  const visits = new Visits(t);
  if (empty(t, { stack: [] })) return;

  const stack: string[] = [];
  let cur: string | null = t.model.root;
  let cameFromRight = false;
  while (cur !== null || stack.length > 0) {
    while (cur !== null) {
      const node: TreeNode = nodeById(t.model, cur)!;
      stack.push(cur);
      t.count('writes');
      t.step({
        line: 'iter-push',
        caption: {
          key: cameFromRight ? 'tree.iter.push.right' : 'tree.iter.push',
          params: { value: node.value },
        },
        annotations: visits.annotations(cur, { rows: { stack: [...stack] }, fresh: [cur] }),
      });
      cameFromRight = false;
      cur = node.left;
    }
    const id = stack.pop()!;
    const node = nodeById(t.model, id)!;
    visits.add(id);
    t.step({
      line: 'iter-pop',
      caption: {
        key: node.right ? 'tree.iter.pop' : 'tree.iter.pop.no-right',
        params: { value: node.value },
      },
      annotations: visits.annotations(id, { rows: { stack: [...stack] } }),
    });
    cur = node.right;
    cameFromRight = cur !== null;
  }
  visits.done(t, { stack: [] });
}

/**
 * Root, children, leaves and height, one step each: the parts of a tree, for the first chapter.
 */
export function parts(t: TreeTracer): void {
  const root = nodeById(t.model, t.model.root);
  if (!root) {
    t.step({ caption: { key: 'tree.parts.empty' } });
    return;
  }
  t.step({
    caption: { key: 'tree.parts.root', params: { value: root.value } },
    annotations: { highlight: { [root.id]: 'active' }, pointers: { root: root.id } },
  });

  const children = [root.left, root.right].filter((id): id is string => id !== null);
  if (children.length > 0) {
    t.step({
      caption: {
        key: children.length === 2 ? 'tree.parts.children' : 'tree.parts.child',
        params: { value: root.value, children: valueList(t, children) },
      },
      annotations: {
        highlight: {
          [root.id]: 'visited',
          ...Object.fromEntries(children.map((id) => [id, 'active'])),
        },
        edges: Object.fromEntries(children.map((id) => [id, 'active'])),
      },
    });
  }

  const leaves = levelOrderIds(t.model).filter((id) => isLeaf(nodeById(t.model, id)!));
  t.step({
    caption: { key: 'tree.parts.leaves', params: { leaves: valueList(t, leaves) } },
    annotations: { highlight: Object.fromEntries(leaves.map((id) => [id, 'found'])) },
  });

  const path = longestPath(t.model);
  t.step({
    caption: {
      key: 'tree.parts.height',
      params: { height: path.length - 1, path: path.map((id) => valueOf(t, id)).join(' → ') },
    },
    annotations: {
      highlight: Object.fromEntries(path.map((id) => [id, 'active'])),
      edges: Object.fromEntries(path.slice(1).map((id) => [id, 'active'])),
    },
  });
}

/**
 * Adds `value` at the first free spot, level by level (how the sandbox grows a plain tree: it
 * stays as compact as it can).
 */
export function add(t: TreeTracer, value: string): void {
  if (t.model.nodes.length >= maxItems) {
    t.fail(
      'tree.full',
      { key: 'tree.full', params: { value, limit: maxItems } },
      { annotations: { container: 'error' } },
    );
    return;
  }
  if (t.model.root === null) {
    let node: TreeNode;
    t.update((tree) => {
      let next: TreeModel;
      [node, next] = withLeaf(tree, value, null, 0);
      return next;
    });
    t.count('writes');
    t.step({
      line: 'add-root',
      caption: { key: 'tree.add.root', params: { value } },
      annotations: { highlight: { [node!.id]: 'new' } },
    });
    return;
  }

  let parent: TreeNode | undefined;
  let side: Side = 0;
  for (const id of levelOrderIds(t.model)) {
    const node = nodeById(t.model, id)!;
    t.count('reads');
    if (node.left === null || node.right === null) {
      parent = node;
      side = node.left === null ? 0 : 1;
      break;
    }
  }
  const spot = parent!;
  t.step({
    line: 'add-find',
    caption: {
      key: side === 0 ? 'tree.add.find.left' : 'tree.add.find.right',
      params: { value, parent: spot.value },
    },
    annotations: {
      highlight: { [spot.id]: 'active' },
      ghost: { parent: spot.id, side, value, state: 'new' },
    },
  });

  let created: TreeNode;
  t.update((tree) => {
    let next: TreeModel;
    [created, next] = withLeaf(tree, value, spot.id, side);
    return next;
  });
  t.count('writes');
  t.step({
    line: 'add-link',
    caption: { key: 'tree.add.linked', params: { value, parent: spot.value } },
    annotations: { highlight: { [created!.id]: 'new' }, edges: { [created!.id]: 'new' } },
  });
}
