// In-place list reversal: re-aim next pointers with prev, cur and next.

// Flips next on each node from cur up to stop; prev starts as what cur should point to.
function reverse(cur, prev, stop) {
  while (cur !== stop) {
    const next = cur.next; // @line reverse-save
    cur.next = prev; // @line reverse-flip
    prev = cur, cur = next; // @line reverse-advance
  }
  return prev; // @line reverse-head
}

function reverseBetween(head, left, right) {
  let before = null, first = head; // @line between-start
  for (let i = 0; i < left; i++) {
    before = first, first = first.next; // @line between-walk
  }
  let after = first;
  for (let i = left; i <= right; i++) after = after.next; // @line between-after
  const front = reverse(first, after, after);
  if (before) before.next = front; // @line between-stitch
  else head = front; // @line between-head
  return head;
}

function reverseGroups(head, k) {
  let before = null, start = head;
  for (;;) {
    let after = start, count = 0;
    while (after && count < k) {
      after = after.next, count++; // @line groups-count
    }
    if (count < k) return head; // @line groups-short
    const front = reverse(start, after, after);
    if (before) before.next = front; // @line groups-stitch
    else head = front; // @line groups-head
    before = start, start = after; // @line groups-next
  }
}

function isPalindrome(head) {
  let slow = head, fast = head; // @line pal-start
  while (fast && fast.next) {
    slow = slow.next, fast = fast.next.next; // @line pal-move
  }
  let left = head, right = reverse(slow, null, null); // @line pal-reverse
  while (right) {
    if (left.value !== right.value) return false; // @line pal-false
    left = left.next, right = right.next; // @line pal-compare
  }
  return true; // @line pal-true
}
