// One walk, depth first: pass what's above down, return what's below up.
// The shape never changes: empty node, left, right, combine.

// Down: each call is given what its path still needs.
function hasPathSum(node, need) {
  if (node === null) return false; // @line ps-null
  if (!node.left && !node.right) return node.value === need; // @line ps-leaf
  const rest = need - node.value; // @line ps-down
  return hasPathSum(node.left, rest) || hasPathSum(node.right, rest); // @line ps-up
}

// Up: each call returns its height, in levels.
function height(node) {
  if (node === null) return 0; // @line h-null
  const left = height(node.left); // @line h-down
  const right = height(node.right); // @line h-down
  return 1 + Math.max(left, right); // @line h-up
}

// Both: return the height, but record the best path on the way.
function diameter(root) {
  let best = 0; // @line d-start
  function walk(node) {
    if (node === null) return 0;
    const left = walk(node.left); // @line d-down
    const right = walk(node.right); // @line d-down
    best = Math.max(best, left + right); // @line d-best
    return 1 + Math.max(left, right); // @line d-up
  }
  walk(root);
  return best; // @line d-done
}

// Up: each call returns the node it found below it, or null.
function lowestCommonAncestor(node, p, q) {
  if (node === null) return null; // @line l-null
  if (node === p || node === q) return node; // @line l-hit
  const left = lowestCommonAncestor(node.left, p, q); // @line l-down
  const right = lowestCommonAncestor(node.right, p, q); // @line l-down
  if (left && right) return node; // @line l-both
  return left ?? right; // @line l-up
}
