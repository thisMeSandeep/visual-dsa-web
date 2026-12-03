class Node {
    int value;
    Node left, right;
    int height = 1; // a leaf is 1 tall, an empty subtree 0

    Node(int value) {
        this.value = value;
    }
}

class AvlTree {
    Node root;

    static int height(Node node) {
        return node == null ? 0 : node.height;
    }

    static int balanceOf(Node node) {
        return height(node.left) - height(node.right);
    }

    static void update(Node node) {
        node.height = 1 + Math.max(height(node.left), height(node.right));
    }

    void insert(int value) {
        if (root == null) root = new Node(value); // @line ins-root
        else root = insertAt(root, value);
    }

    Node insertAt(Node node, int value) {
        if (node == null) return new Node(value); // @line ins-link
        if (value < node.value) node.left = insertAt(node.left, value); // @line ins-left
        else if (value > node.value) node.right = insertAt(node.right, value); // @line ins-right
        else return node; // @line ins-duplicate
        return rebalance(node);
    }

    Node rebalance(Node node) {
        update(node); // @line avl-update
        int balance = balanceOf(node); // @line avl-update
        if (balance > 1) {
            if (balanceOf(node.left) < 0) node.left = rotateLeft(node.left); // @line avl-lr
            return rotateRight(node); // @line avl-ll
        }
        if (balance < -1) {
            if (balanceOf(node.right) > 0) node.right = rotateRight(node.right); // @line avl-rl
            return rotateLeft(node); // @line avl-rr
        }
        return node;
    }

    Node rotateRight(Node z) {
        Node y = z.left;
        z.left = y.right;
        y.right = z; // @line rot-right
        update(z);
        update(y);
        return y;
    }

    Node rotateLeft(Node z) {
        Node y = z.right;
        z.right = y.left;
        y.left = z; // @line rot-left
        update(z);
        update(y);
        return y;
    }

    void delete(int value) {
        root = deleteAt(root, value);
    }

    Node deleteAt(Node node, int value) {
        if (node == null) return null; // @line del-missing
        if (value < node.value) node.left = deleteAt(node.left, value); // @line del-left
        else if (value > node.value) node.right = deleteAt(node.right, value); // @line del-right
        else {
            if (node.left == null || node.right == null) { // @line del-found
                return node.left != null ? node.left : node.right; // @line del-unlink
            }
            Node succ = node.right; // @line del-succ
            while (succ.left != null) succ = succ.left; // @line del-succ
            node.value = succ.value; // @line del-copy
            node.right = deleteAt(node.right, succ.value); // @line del-copy
        }
        return rebalance(node);
    }

    Node search(int value) {
        Node node = root;
        while (node != null) {
            if (value == node.value) return node; // @line bst-found
            if (value < node.value) node = node.left; // @line bst-left
            else node = node.right; // @line bst-right
        }
        return null; // @line bst-missing
    }
}
