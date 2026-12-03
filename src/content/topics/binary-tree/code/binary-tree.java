import java.util.ArrayDeque;
import java.util.Deque;
import java.util.function.IntConsumer;

class Node {
    int value;
    Node left, right;

    Node(int value) {
        this.value = value;
    }
}

class Traversals {
    static void preorder(Node node, IntConsumer visit) {
        if (node == null) return;
        visit.accept(node.value); // @line pre-visit
        preorder(node.left, visit);
        preorder(node.right, visit); // @line pre-right
    }

    static void inorder(Node node, IntConsumer visit) {
        if (node == null) return;
        inorder(node.left, visit); // @line in-left
        visit.accept(node.value); // @line in-visit
        inorder(node.right, visit);
    }

    static void postorder(Node node, IntConsumer visit) {
        if (node == null) return;
        postorder(node.left, visit); // @line post-left
        postorder(node.right, visit); // @line post-right
        visit.accept(node.value); // @line post-visit
    }

    static void levelOrder(Node root, IntConsumer visit) {
        if (root == null) return;
        Deque<Node> queue = new ArrayDeque<>();
        queue.add(root); // @line level-start
        while (!queue.isEmpty()) {
            Node node = queue.poll(); // @line level-dequeue
            visit.accept(node.value); // @line level-dequeue
            if (node.left != null) queue.add(node.left); // @line level-enqueue
            if (node.right != null) queue.add(node.right); // @line level-enqueue
        }
    }

    static void inorderIterative(Node root, IntConsumer visit) {
        Deque<Node> stack = new ArrayDeque<>();
        Node cur = root;
        while (cur != null || !stack.isEmpty()) {
            while (cur != null) {
                stack.push(cur); // @line iter-push
                cur = cur.left; // @line iter-push
            }
            cur = stack.pop(); // @line iter-pop
            visit.accept(cur.value); // @line iter-pop
            cur = cur.right;
        }
    }

    // Adds a value at the first free spot, level by level. Returns the root.
    static Node add(Node root, int value) {
        Node node = new Node(value);
        if (root == null) return node; // @line add-root
        Deque<Node> queue = new ArrayDeque<>();
        queue.add(root);
        while (!queue.isEmpty()) {
            Node parent = queue.poll(); // @line add-find
            if (parent.left == null) {
                parent.left = node; // @line add-link
                return root;
            }
            if (parent.right == null) {
                parent.right = node; // @line add-link
                return root;
            }
            queue.add(parent.left);
            queue.add(parent.right);
        }
        return root;
    }
}
