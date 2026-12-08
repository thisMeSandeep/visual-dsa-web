// Two pointers at two speeds: slow moves one node, fast moves two.

function middle(head) {
  let slow = head, fast = head; // @line mid-start
  while (fast && fast.next) {
    slow = slow.next, fast = fast.next.next; // @line mid-move
  }
  return slow; // @line mid-done
}

function hasCycle(head) {
  let slow = head, fast = head; // @line cycle-start
  while (fast && fast.next) {
    slow = slow.next, fast = fast.next.next; // @line cycle-move
    if (slow === fast) return true; // @line cycle-meet
  }
  return false; // @line cycle-none
}

function cycleStart(head) {
  let slow = head, fast = head; // @line find-start
  while (fast && fast.next) {
    slow = slow.next, fast = fast.next.next; // @line find-move
    if (slow === fast) break; // @line find-meet
  }
  if (!fast || !fast.next) return null; // @line find-none
  slow = head; // @line find-reset
  while (slow !== fast) {
    slow = slow.next, fast = fast.next; // @line find-step
  }
  return slow; // @line find-found
}
