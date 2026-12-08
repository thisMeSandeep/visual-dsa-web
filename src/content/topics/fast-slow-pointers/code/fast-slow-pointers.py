# Two pointers at two speeds: slow moves one node, fast moves two.

def middle(head):
    slow = fast = head  # @line mid-start
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next  # @line mid-move
    return slow  # @line mid-done


def has_cycle(head):
    slow = fast = head  # @line cycle-start
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next  # @line cycle-move
        if slow is fast: return True  # @line cycle-meet
    return False  # @line cycle-none


def cycle_start(head):
    slow = fast = head  # @line find-start
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next  # @line find-move
        if slow is fast: break  # @line find-meet
    if not fast or not fast.next: return None  # @line find-none
    slow = head  # @line find-reset
    while slow is not fast:
        slow, fast = slow.next, fast.next  # @line find-step
    return slow  # @line find-found
