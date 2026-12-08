# In-place list reversal: re-aim next pointers with prev, cur and next.

def reverse(cur, prev, stop):
    # Flips next on each node from cur up to stop; prev starts as what cur should point to.
    while cur is not stop:
        nxt = cur.next  # @line reverse-save
        cur.next = prev  # @line reverse-flip
        prev, cur = cur, nxt  # @line reverse-advance
    return prev  # @line reverse-head


def reverse_between(head, left, right):
    before, first = None, head  # @line between-start
    for _ in range(left):
        before, first = first, first.next  # @line between-walk
    after = first
    for _ in range(right - left + 1): after = after.next  # @line between-after
    front = reverse(first, after, after)
    if before: before.next = front  # @line between-stitch
    else: head = front  # @line between-head
    return head


def reverse_groups(head, k):
    before, start = None, head
    while True:
        after, count = start, 0
        while after and count < k:
            after, count = after.next, count + 1  # @line groups-count
        if count < k: return head  # @line groups-short
        front = reverse(start, after, after)
        if before: before.next = front  # @line groups-stitch
        else: head = front  # @line groups-head
        before, start = start, after  # @line groups-next


def is_palindrome(head):
    slow = fast = head  # @line pal-start
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next  # @line pal-move
    left, right = head, reverse(slow, None, None)  # @line pal-reverse
    while right:
        if left.val != right.val: return False  # @line pal-false
        left, right = left.next, right.next  # @line pal-compare
    return True  # @line pal-true
