import java.util.function.IntConsumer;

class Node {
    int value;
    Node next;

    Node(int value) {
        this.value = value;
    }
}

// A singly linked list whose last node points back at the head.
// It keeps a tail pointer, so tail.next is always the head.
class CircularLinkedList {
    Node head, tail;

    void insertHead(int value) {
        insert(value, true);
    }

    void insertTail(int value) {
        insert(value, false);
    }

    void insert(int value, boolean atHead) {
        Node node = new Node(value); // @line circ-create
        if (head == null) {
            node.next = node; // @line circ-self
            head = tail = node; // @line circ-self
            return;
        }
        node.next = head; // @line circ-link
        tail.next = node; // @line circ-close
        if (atHead) head = node; // @line circ-head
        else tail = node; // @line circ-tail
    }

    // Walks once round from the head: the node before the one holding value, or null.
    Node findPrev(int value) {
        if (head == null) return null; // @line circ-missing
        Node prev = tail;
        Node cur = head;
        while (true) {
            if (cur.value == value) return prev; // @line circ-found
            prev = cur;
            cur = cur.next; // @line circ-walk
            if (cur == head) return null; // @line circ-missing
        }
    }

    boolean search(int value) {
        return findPrev(value) != null;
    }

    void delete(int value) {
        Node prev = findPrev(value);
        if (prev == null) return;
        Node cur = prev.next;
        if (cur.next == cur) { head = tail = null; return; } // @line circ-unlink
        prev.next = cur.next; // @line circ-unlink
        if (cur == head) head = cur.next; // @line circ-unlink
        if (cur == tail) tail = prev; // @line circ-unlink
    }

    void traverse(IntConsumer visit) {
        if (head == null) return;
        Node cur = head;
        do {
            visit.accept(cur.value); // @line circ-visit
            cur = cur.next;
        } while (cur != head); // @line circ-back
    }

    // Round-robin: serve the head, then it's the next node's turn.
    Integer nextTurn() {
        if (head == null) return null;
        int served = head.value; // @line circ-serve
        tail = head; // @line circ-rotate
        head = head.next; // @line circ-rotate
        return served;
    }
}
