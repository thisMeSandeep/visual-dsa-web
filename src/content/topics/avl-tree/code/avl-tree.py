class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None
        self.height = 1  # a leaf is 1 tall, an empty subtree 0


def height(node):
    return 0 if node is None else node.height


def balance_of(node):
    return height(node.left) - height(node.right)


def update(node):
    node.height = 1 + max(height(node.left), height(node.right))


class AvlTree:
    def __init__(self):
        self.root = None

    def insert(self, value):
        if self.root is None: self.root = Node(value)  # @line ins-root
        else: self.root = self.insert_at(self.root, value)

    def insert_at(self, node, value):
        if node is None: return Node(value)  # @line ins-link
        if value < node.value: node.left = self.insert_at(node.left, value)  # @line ins-left
        elif value > node.value: node.right = self.insert_at(node.right, value)  # @line ins-right
        else: return node  # @line ins-duplicate
        return self.rebalance(node)

    def rebalance(self, node):
        update(node)  # @line avl-update
        balance = balance_of(node)  # @line avl-update
        if balance > 1:
            if balance_of(node.left) < 0: node.left = self.rotate_left(node.left)  # @line avl-lr
            return self.rotate_right(node)  # @line avl-ll
        if balance < -1:
            if balance_of(node.right) > 0: node.right = self.rotate_right(node.right)  # @line avl-rl
            return self.rotate_left(node)  # @line avl-rr
        return node

    def rotate_right(self, z):
        y = z.left
        z.left = y.right
        y.right = z  # @line rot-right
        update(z)
        update(y)
        return y

    def rotate_left(self, z):
        y = z.right
        z.right = y.left
        y.left = z  # @line rot-left
        update(z)
        update(y)
        return y

    def delete(self, value):
        self.root = self.delete_at(self.root, value)

    def delete_at(self, node, value):
        if node is None: return None  # @line del-missing
        if value < node.value: node.left = self.delete_at(node.left, value)  # @line del-left
        elif value > node.value: node.right = self.delete_at(node.right, value)  # @line del-right
        else:
            if node.left is None or node.right is None:  # @line del-found
                return node.left if node.left is not None else node.right  # @line del-unlink
            succ = node.right  # @line del-succ
            while succ.left is not None: succ = succ.left  # @line del-succ
            node.value = succ.value  # @line del-copy
            node.right = self.delete_at(node.right, succ.value)  # @line del-copy
        return self.rebalance(node)

    def search(self, value):
        node = self.root
        while node is not None:
            if value == node.value: return node  # @line bst-found
            if value < node.value: node = node.left  # @line bst-left
            else: node = node.right  # @line bst-right
        return None  # @line bst-missing
