// Two pointers at two speeds: slow moves one node, fast moves two.
class FastSlowPointers {
    static class Node { int value; Node next; }

    static Node middle(Node head) {
        Node slow = head, fast = head; // @line mid-start
        while (fast != null && fast.next != null) {
            slow = slow.next; fast = fast.next.next; // @line mid-move
        }
        return slow; // @line mid-done
    }

    static boolean hasCycle(Node head) {
        Node slow = head, fast = head; // @line cycle-start
        while (fast != null && fast.next != null) {
            slow = slow.next; fast = fast.next.next; // @line cycle-move
            if (slow == fast) return true; // @line cycle-meet
        }
        return false; // @line cycle-none
    }

    static Node cycleStart(Node head) {
        Node slow = head, fast = head; // @line find-start
        while (fast != null && fast.next != null) {
            slow = slow.next; fast = fast.next.next; // @line find-move
            if (slow == fast) break; // @line find-meet
        }
        if (fast == null || fast.next == null) return null; // @line find-none
        slow = head; // @line find-reset
        while (slow != fast) {
            slow = slow.next; fast = fast.next; // @line find-step
        }
        return slow; // @line find-found
    }
}
