from collections import deque


class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None


def preorder(node, visit):
    if node is None:
        return
    visit(node.value)  # @line pre-visit
    preorder(node.left, visit)
    preorder(node.right, visit)  # @line pre-right


def inorder(node, visit):
    if node is None:
        return
    inorder(node.left, visit)  # @line in-left
    visit(node.value)  # @line in-visit
    inorder(node.right, visit)


def postorder(node, visit):
    if node is None:
        return
    postorder(node.left, visit)  # @line post-left
    postorder(node.right, visit)  # @line post-right
    visit(node.value)  # @line post-visit


def level_order(root, visit):
    if root is None:
        return
    queue = deque([root])  # @line level-start
    while queue:
        node = queue.popleft()  # @line level-dequeue
        visit(node.value)  # @line level-dequeue
        if node.left is not None: queue.append(node.left)  # @line level-enqueue
        if node.right is not None: queue.append(node.right)  # @line level-enqueue


def inorder_iterative(root, visit):
    stack = []
    cur = root
    while cur is not None or stack:
        while cur is not None:
            stack.append(cur)  # @line iter-push
            cur = cur.left  # @line iter-push
        cur = stack.pop()  # @line iter-pop
        visit(cur.value)  # @line iter-pop
        cur = cur.right


def add(root, value):
    """Adds a value at the first free spot, level by level. Returns the root."""
    node = Node(value)
    if root is None:
        return node  # @line add-root
    queue = deque([root])
    while queue:
        parent = queue.popleft()  # @line add-find
        if parent.left is None:
            parent.left = node  # @line add-link
            return root
        if parent.right is None:
            parent.right = node  # @line add-link
            return root
        queue.extend([parent.left, parent.right])
    return root
