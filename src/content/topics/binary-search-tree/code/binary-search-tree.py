class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None


class BinarySearchTree:
    def __init__(self):
        self.root = None

    def search(self, value):
        node = self.root
        while node is not None:
            if value == node.value: return node  # @line bst-found
            if value < node.value: node = node.left  # @line bst-left
            else: node = node.right  # @line bst-right
        return None  # @line bst-missing

    def insert(self, value):
        if self.root is None:
            self.root = Node(value)  # @line ins-root
            return
        node = self.root
        while True:
            if value == node.value: return  # @line ins-duplicate
            if value < node.value:  # @line ins-left
                if node.left is None:
                    node.left = Node(value)  # @line ins-link
                    return
                node = node.left  # @line ins-left
            else:  # @line ins-right
                if node.right is None:
                    node.right = Node(value)  # @line ins-link
                    return
                node = node.right  # @line ins-right

    def min(self):
        if self.root is None: return None  # @line min-empty
        node = self.root
        while node.left is not None: node = node.left  # @line min-walk
        return node.value  # @line min-found

    def max(self):
        if self.root is None: return None  # @line max-empty
        node = self.root
        while node.right is not None: node = node.right  # @line max-walk
        return node.value  # @line max-found

    def delete(self, value):
        parent = None
        node = self.root
        while node is not None and node.value != value:
            parent = node
            if value < node.value: node = node.left  # @line del-left
            else: node = node.right  # @line del-right
        if node is None: return  # @line del-missing
        if node.left is not None and node.right is not None:  # @line del-found
            # Two children: take the in-order successor's value.
            parent = node
            succ = node.right  # @line del-succ
            while succ.left is not None:
                parent = succ
                succ = succ.left  # @line del-succ
            node.value = succ.value  # @line del-copy
            node = succ  # @line del-copy
        # Now node has at most one child: lift it into node's place.
        child = node.left if node.left is not None else node.right  # @line del-unlink
        if parent is None: self.root = child  # @line del-unlink
        elif parent.left is node: parent.left = child  # @line del-unlink
        else: parent.right = child  # @line del-unlink

    def inorder(self, node, visit):
        if node is None:
            return
        self.inorder(node.left, visit)  # @line in-left
        visit(node.value)  # @line in-visit
        self.inorder(node.right, visit)
