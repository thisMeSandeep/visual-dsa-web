/**
 * Binary trees (ALGORITHM-CATALOG T1, T2, T4): nodes with a left and a right child pointer. One
 * model serves three topics: a plain binary tree, built level by level; a binary search tree
 * (`ordered`), built by inserting values; and an AVL tree (`ordered` and `balanced`), which
 * rotates after each change so no node's subtrees differ in height by more than one. Plain
 * immutable data plus pure functions.
 */
import { config } from '@/config';

export type TreeNode = Readonly<{
  /** Stable across steps so the canvas can animate this exact node (never reused). */
  id: string;
  value: string;
  left: string | null;
  right: string | null;
}>;

export type TreeModel = Readonly<{
  nodes: readonly TreeNode[];
  root: string | null;
  /** A binary search tree: smaller values to the left, larger to the right. */
  ordered: boolean;
  /** An AVL tree: rebalanced by rotations after every insert and delete. */
  balanced: boolean;
  /** Next node id number; only ever grows. */
  nextId: number;
}>;

/** Which child: 0 is left, 1 is right (the tree renderer's child index). */
export type Side = 0 | 1;

const { maxItems } = config.engine;

export const treeNodeId = (n: number) => `node-${n}`;

export const nodeById = (tree: TreeModel, id: string | null): TreeNode | undefined =>
  id === null ? undefined : tree.nodes.find((node) => node.id === id);

/** The node whose left or right child is `id`, and which side it's on. */
export function parentOf(
  tree: TreeModel,
  id: string,
): { parent: TreeNode; side: Side } | undefined {
  for (const node of tree.nodes) {
    if (node.left === id) return { parent: node, side: 0 };
    if (node.right === id) return { parent: node, side: 1 };
  }
  return undefined;
}

export const childOn = (node: TreeNode, side: Side) => (side === 0 ? node.left : node.right);

/** Node ids reachable from the root, level by level. Stops at a repeat, so it always ends. */
export function levelOrderIds(tree: TreeModel): string[] {
  const ids: string[] = [];
  const queue = tree.root === null ? [] : [tree.root];
  while (queue.length > 0 && ids.length < tree.nodes.length) {
    const id = queue.shift()!;
    if (ids.includes(id)) continue;
    ids.push(id);
    const node = nodeById(tree, id);
    if (node?.left) queue.push(node.left);
    if (node?.right) queue.push(node.right);
  }
  return ids;
}

/** Node ids in in-order (left, node, right). */
export function inorderIds(
  tree: TreeModel,
  id: string | null = tree.root,
  seen = new Set<string>(),
): string[] {
  const node = nodeById(tree, id);
  if (!node || seen.has(node.id)) return [];
  seen.add(node.id);
  return [...inorderIds(tree, node.left, seen), node.id, ...inorderIds(tree, node.right, seen)];
}

export const size = (tree: TreeModel) => levelOrderIds(tree).length;

/** Edges on the longest path down from `id`: 0 for a leaf, −1 for an empty tree. */
export function height(tree: TreeModel, id: string | null = tree.root, depth = 0): number {
  const node = nodeById(tree, id);
  if (!node || depth > tree.nodes.length) return -1;
  return 1 + Math.max(height(tree, node.left, depth + 1), height(tree, node.right, depth + 1));
}

/** Node ids on one longest path from the root down to a leaf (the height's path). */
export function longestPath(tree: TreeModel, id: string | null = tree.root): string[] {
  const node = nodeById(tree, id);
  if (!node) return [];
  const left = longestPath(tree, node.left);
  const right = longestPath(tree, node.right);
  return [node.id, ...(right.length > left.length ? right : left)];
}

export const isLeaf = (node: TreeNode) => node.left === null && node.right === null;

/** Values compare as numbers in a binary search tree. */
export const compareValues = (a: string, b: string) => Number(a) - Number(b);

/** The tree with node `id` changed. */
export function withNode(
  tree: TreeModel,
  id: string,
  change: Partial<Omit<TreeNode, 'id'>>,
): TreeModel {
  return {
    ...tree,
    nodes: tree.nodes.map((node) => (node.id === id ? { ...node, ...change } : node)),
  };
}

/** A new leaf for `value` as `parent`'s child on `side`, or as the root when there's no parent. */
export function withLeaf(
  tree: TreeModel,
  value: string,
  parent: string | null,
  side: Side,
): [TreeNode, TreeModel] {
  const node: TreeNode = { id: treeNodeId(tree.nextId), value, left: null, right: null };
  let next: TreeModel = { ...tree, nodes: [...tree.nodes, node], nextId: tree.nextId + 1 };
  next =
    parent === null
      ? { ...next, root: node.id }
      : withNode(next, parent, side === 0 ? { left: node.id } : { right: node.id });
  return [node, next];
}

/**
 * The tree with node `id` taken out and `replacement` (one of its children, or null) put in its
 * place: its parent's pointer, or the root, now points at the replacement.
 */
export function withReplaced(tree: TreeModel, id: string, replacement: string | null): TreeModel {
  const link = parentOf(tree, id);
  const relinked = link
    ? withNode(
        tree,
        link.parent.id,
        link.side === 0 ? { left: replacement } : { right: replacement },
      )
    : { ...tree, root: replacement };
  return { ...relinked, nodes: relinked.nodes.filter((node) => node.id !== id) };
}

/**
 * A plain binary tree from values in level order, `null` for a missing child (as in
 * `[8, 3, 10, null, 6]`). A missing node's children are skipped, as LeetCode writes trees.
 */
export function createBinaryTree(levelOrder: readonly (string | null)[] = []): TreeModel {
  const values = levelOrder.filter((value): value is string => value !== null);
  if (values.length > maxItems) {
    throw new RangeError(`A tree here holds at most ${maxItems} nodes, got ${values.length}`);
  }
  let tree: TreeModel = { nodes: [], root: null, ordered: false, balanced: false, nextId: 0 };
  const first = levelOrder[0];
  if (first === undefined || first === null) return tree;

  let node: TreeNode;
  [node, tree] = withLeaf(tree, first, null, 0);
  const queue = [node.id];
  let next = 1;
  while (queue.length > 0 && next < levelOrder.length) {
    const parent = queue.shift()!;
    for (const side of [0, 1] as const) {
      const value = levelOrder[next++];
      if (value === undefined || value === null) continue;
      [node, tree] = withLeaf(tree, value, parent, side);
      queue.push(node.id);
    }
  }
  return tree;
}

/** Where `value` belongs in a binary search tree: the node to hang it from and which side. */
export function insertionPoint(
  tree: TreeModel,
  value: string,
): { parent: string | null; side: Side; existing?: string } {
  let parent: string | null = null;
  let side: Side = 0;
  let id = tree.root;
  for (let guard = 0; id !== null && guard <= tree.nodes.length; guard++) {
    const node = nodeById(tree, id)!;
    const order = compareValues(value, node.value);
    if (order === 0) return { parent, side, existing: node.id };
    parent = node.id;
    side = order < 0 ? 0 : 1;
    id = childOn(node, side);
  }
  return { parent, side };
}

/**
 * A binary search tree with `values` inserted in order (numbers, no repeats). With `balanced`,
 * an AVL tree: each insert is followed by the rotations that keep it balanced.
 */
export function createBst(
  values: readonly string[] = [],
  { balanced = false }: { balanced?: boolean } = {},
): TreeModel {
  if (values.length > maxItems) {
    throw new RangeError(`A tree here holds at most ${maxItems} nodes, got ${values.length}`);
  }
  let tree: TreeModel = { nodes: [], root: null, ordered: true, balanced, nextId: 0 };
  for (const value of values) {
    if (!Number.isFinite(Number(value))) {
      throw new RangeError(`A binary search tree holds numbers, got "${value}"`);
    }
    const point = insertionPoint(tree, value);
    if (point.existing !== undefined) {
      throw new RangeError(`${value} is in the list twice; a binary search tree keeps one of each`);
    }
    let node: TreeNode;
    [node, tree] = withLeaf(tree, value, point.parent, point.side);
    if (balanced) {
      for (const id of ancestorsOf(tree, node.id)) tree = rebalanced(tree, id);
    }
  }
  return tree;
}

/** An AVL tree with `values` inserted in order. */
export const createAvl = (values: readonly string[] = []) => createBst(values, { balanced: true });

/* AVL balance and rotations --------------------------------------------------------------------- */

/** Height of the left subtree minus the right: +2 or −2 means a node needs rebalancing. */
export function balanceOf(tree: TreeModel, id: string): number {
  const node = nodeById(tree, id);
  return node ? height(tree, node.left) - height(tree, node.right) : 0;
}

/** A balance factor as the canvas and captions show it: +1, 0, −1. */
export const balanceText = (balance: number) =>
  balance > 0 ? `+${balance}` : balance < 0 ? `−${-balance}` : '0';

/** Ids from `id`'s parent up to the root: the nodes whose heights a change below can affect. */
export function ancestorsOf(tree: TreeModel, id: string): string[] {
  const ids: string[] = [];
  for (let link = parentOf(tree, id); link && ids.length < tree.nodes.length;) {
    ids.push(link.parent.id);
    link = parentOf(tree, link.parent.id);
  }
  return ids;
}

/**
 * A rotation at `id`. Right: its left child y rises into its place, `id` becomes y's right child,
 * and y's old right subtree moves across to be `id`'s left. Left is the mirror image. The
 * in-order sequence never changes, so the tree stays a binary search tree.
 */
export function rotated(tree: TreeModel, id: string, direction: 'left' | 'right'): TreeModel {
  const z = nodeById(tree, id);
  const y = nodeById(tree, z ? (direction === 'right' ? z.left : z.right) : null);
  if (!z || !y) return tree;
  const link = parentOf(tree, z.id);
  let next =
    direction === 'right'
      ? withNode(withNode(tree, z.id, { left: y.right }), y.id, { right: z.id })
      : withNode(withNode(tree, z.id, { right: y.left }), y.id, { left: z.id });
  next = link
    ? withNode(next, link.parent.id, link.side === 0 ? { left: y.id } : { right: y.id })
    : { ...next, root: y.id };
  return next;
}

export type Imbalance = 'LL' | 'LR' | 'RR' | 'RL';

/** Which of the four cases an unbalanced node is, by which way it and its taller child lean. */
export function imbalanceAt(tree: TreeModel, id: string): Imbalance | undefined {
  const balance = balanceOf(tree, id);
  const node = nodeById(tree, id);
  if (!node || Math.abs(balance) <= 1) return undefined;
  if (balance > 1) return balanceOf(tree, node.left!) < 0 ? 'LR' : 'LL';
  return balanceOf(tree, node.right!) > 0 ? 'RL' : 'RR';
}

/** The tree with node `id` rebalanced by one or two rotations, if it needs it. */
export function rebalanced(tree: TreeModel, id: string): TreeModel {
  const node = nodeById(tree, id);
  switch (node ? imbalanceAt(tree, id) : undefined) {
    case 'LL':
      return rotated(tree, id, 'right');
    case 'LR':
      return rotated(rotated(tree, node!.left!, 'left'), id, 'right');
    case 'RR':
      return rotated(tree, id, 'left');
    case 'RL':
      return rotated(rotated(tree, node!.right!, 'right'), id, 'left');
    default:
      return tree;
  }
}
