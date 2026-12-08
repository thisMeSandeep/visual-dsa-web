// Top k: a min-heap that never holds more than k. Its root is the one to beat.
// MinHeap(compare) is any binary heap with size, peek, push, pop and replace (see Heap).

function kLargest(nums, k) {
  const heap = new MinHeap((a, b) => a - b); // @line k-init
  for (const x of nums) {
    if (heap.size < k) {
      heap.push(x); // @line k-push
    } else if (x > heap.peek()) { // @line k-compare
      heap.replace(x); // @line k-replace
    }
  }
  return heap; // @line k-done
}

function kthLargest(nums, k) {
  const heap = kLargest(nums, k);
  return heap.size === k ? heap.peek() : undefined; // @line k-kth
}

function kMostFrequent(nums, k) {
  const counts = new Map(); // @line f-init
  for (const x of nums) {
    counts.set(x, (counts.get(x) ?? 0) + 1); // @line f-count
  }
  const heap = new MinHeap((a, b) => a.count - b.count); // @line f-heap
  for (const [x, count] of counts) {
    if (heap.size < k) {
      heap.push({ x, count }); // @line f-push
    } else if (count > heap.peek().count) { // @line f-compare
      heap.replace({ x, count }); // @line f-replace
    }
  }
  return heap.items.map((entry) => entry.x); // @line f-done
}

function mergeKSorted(lists) {
  const heap = new MinHeap((a, b) => a.value - b.value); // @line m-init
  lists.forEach((list, i) => {
    if (list.length > 0) heap.push({ value: list[0], i, j: 0 }); // @line m-push
  });
  const out = [];
  while (heap.size > 0) {
    const { value, i, j } = heap.peek();
    out.push(value); // @line m-take
    if (j + 1 < lists[i].length) {
      heap.replace({ value: lists[i][j + 1], i, j: j + 1 }); // @line m-next
    } else {
      heap.pop(); // @line m-pop
    }
  }
  return out; // @line m-done
}
