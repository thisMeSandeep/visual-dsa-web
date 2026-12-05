// Heap sort: build a max-heap in the array, then swap the largest item to the end, round by round.
function heapSort(items) {
  const n = items.length;
  // Build the max-heap in O(n): sift down every parent, last first.
  for (let i = Math.floor((n - 2) / 2); i >= 0; i--) { // @line build-start
    siftDown(items, i, n); // @line build-node
  }
  let size = n;
  while (size > 1) {
    [items[0], items[size - 1]] = [items[size - 1], items[0]]; // @line sort-swap
    size--; // @line sort-placed
    siftDown(items, 0, size); // @line sort-sift
  }
  return items; // @line sort-done
}

// Moves items[i] down while a child is larger. Only items[0..size) are the heap.
function siftDown(items, i, size) {
  while (true) {
    let child = 2 * i + 1;
    if (child >= size) return; // @line down-done
    if (child + 1 < size && items[child + 1] > items[child]) child++; // @line down-compare
    if (items[i] >= items[child]) return; // @line down-done
    [items[i], items[child]] = [items[child], items[i]]; // @line down-swap
    i = child;
  }
}
