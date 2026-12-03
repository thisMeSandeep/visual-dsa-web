import java.util.function.IntConsumer;

class Node {
    int value;
    Node left, right;

    Node(int value) {
        this.value = value;
    }
}

class BinarySearchTree {
    Node root;

    Node search(int value) {
        Node node = root;
        while (node != null) {
            if (value == node.value) return node; // @line bst-found
            if (value < node.value) node = node.left; // @line bst-left
            else node = node.right; // @line bst-right
        }
        return null; // @line bst-missing
    }

    void insert(int value) {
        if (root == null) {
            root = new Node(value); // @line ins-root
            return;
        }
        Node node = root;
        while (true) {
            if (value == node.value) return; // @line ins-duplicate
            if (value < node.value) { // @line ins-left
                if (node.left == null) {
                    node.left = new Node(value); // @line ins-link
                    return;
                }
                node = node.left; // @line ins-left
            } else { // @line ins-right
                if (node.right == null) {
                    node.right = new Node(value); // @line ins-link
                    return;
                }
                node = node.right; // @line ins-right
            }
        }
    }

    Integer min() {
        if (root == null) return null; // @line min-empty
        Node node = root;
        while (node.left != null) node = node.left; // @line min-walk
        return node.value; // @line min-found
    }

    Integer max() {
        if (root == null) return null; // @line max-empty
        Node node = root;
        while (node.right != null) node = node.right; // @line max-walk
        return node.value; // @line max-found
    }

    void delete(int value) {
        Node parent = null;
        Node node = root;
        while (node != null && node.value != value) {
            parent = node;
            if (value < node.value) node = node.left; // @line del-left
            else node = node.right; // @line del-right
        }
        if (node == null) return; // @line del-missing
        if (node.left != null && node.right != null) { // @line del-found
            // Two children: take the in-order successor's value.
            parent = node;
            Node succ = node.right; // @line del-succ
            while (succ.left != null) {
                parent = succ;
                succ = succ.left; // @line del-succ
            }
            node.value = succ.value; // @line del-copy
            node = succ; // @line del-copy
        }
        // Now node has at most one child: lift it into node's place.
        Node child = node.left != null ? node.left : node.right; // @line del-unlink
        if (parent == null) root = child; // @line del-unlink
        else if (parent.left == node) parent.left = child; // @line del-unlink
        else parent.right = child; // @line del-unlink
    }

    void inorder(Node node, IntConsumer visit) {
        if (node == null) return;
        inorder(node.left, visit); // @line in-left
        visit.accept(node.value); // @line in-visit
        inorder(node.right, visit);
    }
}
