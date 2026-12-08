// In-place list reversal: re-aim next pointers with prev, cur and next.
class ListReversal {
    static class Node { int value; Node next; }

    // Flips next on each node from cur up to stop; prev starts as what cur should point to.
    static Node reverse(Node cur, Node prev, Node stop) {
        while (cur != stop) {
            Node next = cur.next; // @line reverse-save
            cur.next = prev; // @line reverse-flip
            prev = cur; cur = next; // @line reverse-advance
        }
        return prev; // @line reverse-head
    }

    static Node reverseBetween(Node head, int left, int right) {
        Node before = null, first = head; // @line between-start
        for (int i = 0; i < left; i++) {
            before = first; first = first.next; // @line between-walk
        }
        Node after = first;
        for (int i = left; i <= right; i++) after = after.next; // @line between-after
        Node front = reverse(first, after, after);
        if (before != null) before.next = front; // @line between-stitch
        else head = front; // @line between-head
        return head;
    }

    static Node reverseGroups(Node head, int k) {
        Node before = null, start = head;
        while (true) {
            Node after = start;
            int count = 0;
            while (after != null && count < k) {
                after = after.next; count++; // @line groups-count
            }
            if (count < k) return head; // @line groups-short
            Node front = reverse(start, after, after);
            if (before != null) before.next = front; // @line groups-stitch
            else head = front; // @line groups-head
            before = start; start = after; // @line groups-next
        }
    }

    static boolean isPalindrome(Node head) {
        Node slow = head, fast = head; // @line pal-start
        while (fast != null && fast.next != null) {
            slow = slow.next; fast = fast.next.next; // @line pal-move
        }
        Node left = head, right = reverse(slow, null, null); // @line pal-reverse
        while (right != null) {
            if (left.value != right.value) return false; // @line pal-false
            left = left.next; right = right.next; // @line pal-compare
        }
        return true; // @line pal-true
    }
}
