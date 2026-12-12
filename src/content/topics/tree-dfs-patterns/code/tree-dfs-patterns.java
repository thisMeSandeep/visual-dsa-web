// One walk, depth first: pass what's above down, return what's below up.
// The shape never changes: empty node, left, right, combine.
class TreeDfs {
    static class Node {
        int value;
        Node left, right;
    }

    // Down: each call is given what its path still needs.
    static boolean hasPathSum(Node node, int need) {
        if (node == null) return false; // @line ps-null
        if (node.left == null && node.right == null) return node.value == need; // @line ps-leaf
        int rest = need - node.value; // @line ps-down
        return hasPathSum(node.left, rest) || hasPathSum(node.right, rest); // @line ps-up
    }

    // Up: each call returns its height, in levels.
    static int height(Node node) {
        if (node == null) return 0; // @line h-null
        int left = height(node.left); // @line h-down
        int right = height(node.right); // @line h-down
        return 1 + Math.max(left, right); // @line h-up
    }

    // Both: return the height, but record the best path on the way.
    private int best;

    int diameter(Node root) {
        best = 0; // @line d-start
        walk(root);
        return best; // @line d-done
    }

    private int walk(Node node) {
        if (node == null) return 0;
        int left = walk(node.left); // @line d-down
        int right = walk(node.right); // @line d-down
        best = Math.max(best, left + right); // @line d-best
        return 1 + Math.max(left, right); // @line d-up
    }

    // Up: each call returns the node it found below it, or null.
    static Node lowestCommonAncestor(Node node, Node p, Node q) {
        if (node == null) return null; // @line l-null
        if (node == p || node == q) return node; // @line l-hit
        Node left = lowestCommonAncestor(node.left, p, q); // @line l-down
        Node right = lowestCommonAncestor(node.right, p, q); // @line l-down
        if (left != null && right != null) return node; // @line l-both
        return left != null ? left : right; // @line l-up
    }
}
