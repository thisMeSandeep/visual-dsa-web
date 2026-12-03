/**
 * Tidy tree layout (Reingold–Tilford, TECH-STACK §3e). Pure, so it's unit-tested.
 *
 *            8
 *         /     \           Each subtree is laid out on its own, then its children's subtrees
 *        3       10         are pushed apart until, on every level they share, they're at least
 *       / \        \        `gap` apart. A parent is centred over its first and last child. In a
 *      1   6        14      binary tree a lone child sits half a step to its side (10 → 14), so
 *                           left and right children never look alike.
 *
 * Subtrees are compared by their contours (the leftmost and rightmost edge on each level), so
 * small subtrees tuck under wide ones instead of every leaf getting its own column.
 */

export type TidyNode = {
  id: string;
  /** Parent's id; none (or an id that isn't a node) makes this a root. */
  parent?: string;
  /** Place among its parent's children. In a binary tree, 0 is left and 1 is right. */
  index: number;
  width: number;
};

export type TidyOptions = {
  binary: boolean;
  /** Least space between neighbouring nodes on a level. */
  gap: number;
};

/** A node's centre (the drawing's left edge is at 0) and its depth (roots are 0). */
export type TidyPlace = { x: number; depth: number };

/** Per level from a subtree's root down: its leftmost and rightmost edge, from the root's centre. */
type Contour = { left: number[]; right: number[] };

/**
 * Places every node reachable from a root. Several roots (a node detached mid-operation) are
 * laid out side by side like siblings. Nodes caught in a cycle have no root and are left out.
 */
export function tidyLayout(
  nodes: readonly TidyNode[],
  { binary, gap }: TidyOptions,
): Map<string, TidyPlace> {
  const ids = new Set(nodes.map((node) => node.id));
  const children = new Map<string, TidyNode[]>();
  const roots: TidyNode[] = [];
  for (const node of nodes) {
    if (node.parent !== undefined && node.parent !== node.id && ids.has(node.parent)) {
      children.set(node.parent, [...(children.get(node.parent) ?? []), node]);
    } else {
      roots.push(node);
    }
  }
  const byIndex = (a: TidyNode, b: TidyNode) => a.index - b.index;

  // First pass, bottom up: each child's centre relative to its parent's.
  const offsets = new Map<string, number>();
  const seen = new Set<string>();

  function layoutSubtree(node: TidyNode): Contour {
    seen.add(node.id);
    const half = node.width / 2;
    const kids = (children.get(node.id) ?? []).filter((kid) => !seen.has(kid.id)).sort(byIndex);
    if (kids.length === 0) return { left: [-half], right: [half] };

    const row = placeRow(kids.map(layoutSubtree), gap);
    const first = row.positions[0] ?? 0;
    const last = row.positions.at(-1) ?? 0;
    const lone = kids.length === 1 ? kids[0] : undefined;
    // A lone child of a binary node sits half a step left (index 0) or right of its parent.
    const loneShift = lone ? (lone.width + gap) / 2 : 0;
    const centre =
      binary && lone
        ? lone.index === 0
          ? first + loneShift
          : first - loneShift
        : (first + last) / 2;
    kids.forEach((kid, i) => offsets.set(kid.id, (row.positions[i] ?? 0) - centre));

    return {
      left: [-half, ...row.contour.left.map((x) => x - centre)],
      right: [half, ...row.contour.right.map((x) => x - centre)],
    };
  }

  const sortedRoots = [...roots].sort(byIndex);
  const forest = placeRow(sortedRoots.map(layoutSubtree), gap);

  // Second pass, top down: absolute centres and depths.
  const places = new Map<string, TidyPlace>();
  function place(node: TidyNode, x: number, depth: number) {
    places.set(node.id, { x, depth });
    for (const kid of children.get(node.id) ?? []) {
      const offset = offsets.get(kid.id);
      if (offset !== undefined && !places.has(kid.id)) place(kid, x + offset, depth + 1);
    }
  }
  sortedRoots.forEach((root, i) => place(root, forest.positions[i] ?? 0, 0));

  // Shift everything so the leftmost edge is at 0.
  const widths = new Map(nodes.map((node) => [node.id, node.width]));
  const left = Math.min(...[...places].map(([id, { x }]) => x - (widths.get(id) ?? 0) / 2));
  for (const [id, { x, depth }] of places) places.set(id, { x: x - left, depth });
  return places;
}

/**
 * Puts subtrees side by side, left to right, each as far left as its contour allows. Returns
 * each subtree root's centre (the first at 0) and the row's combined contour.
 */
function placeRow(contours: Contour[], gap: number): { positions: number[]; contour: Contour } {
  const positions: number[] = [];
  const left: number[] = [];
  const right: number[] = [];
  for (const contour of contours) {
    let shift = 0;
    if (positions.length > 0) {
      shift = -Infinity;
      const shared = Math.min(right.length, contour.left.length);
      for (let d = 0; d < shared; d++) {
        shift = Math.max(shift, (right[d] ?? 0) - (contour.left[d] ?? 0) + gap);
      }
    }
    positions.push(shift);
    contour.left.forEach((x, d) => {
      left[d] = Math.min(left[d] ?? Infinity, x + shift);
    });
    contour.right.forEach((x, d) => {
      right[d] = Math.max(right[d] ?? -Infinity, x + shift);
    });
  }
  return { positions, contour: { left, right } };
}
