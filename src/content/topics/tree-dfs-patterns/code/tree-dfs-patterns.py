# One walk, depth first: pass what's above down, return what's below up.
# The shape never changes: empty node, left, right, combine.


# Down: each call is given what its path still needs.
def has_path_sum(node, need):
    if node is None:
        return False  # @line ps-null
    if node.left is None and node.right is None:
        return node.value == need  # @line ps-leaf
    rest = need - node.value  # @line ps-down
    return has_path_sum(node.left, rest) or has_path_sum(node.right, rest)  # @line ps-up


# Up: each call returns its height, in levels.
def height(node):
    if node is None:
        return 0  # @line h-null
    left = height(node.left)  # @line h-down
    right = height(node.right)  # @line h-down
    return 1 + max(left, right)  # @line h-up


# Both: return the height, but record the best path on the way.
def diameter(root):
    best = 0  # @line d-start

    def walk(node):
        nonlocal best
        if node is None:
            return 0
        left = walk(node.left)  # @line d-down
        right = walk(node.right)  # @line d-down
        best = max(best, left + right)  # @line d-best
        return 1 + max(left, right)  # @line d-up

    walk(root)
    return best  # @line d-done


# Up: each call returns the node it found below it, or None.
def lowest_common_ancestor(node, p, q):
    if node is None:
        return None  # @line l-null
    if node is p or node is q:
        return node  # @line l-hit
    left = lowest_common_ancestor(node.left, p, q)  # @line l-down
    right = lowest_common_ancestor(node.right, p, q)  # @line l-down
    if left and right:
        return node  # @line l-both
    return left or right  # @line l-up
