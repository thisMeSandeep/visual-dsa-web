#include <utility>
#include <vector>

// Moves items[i] down while a child is larger. Only items[0..size) are the heap.
void siftDown(std::vector<int>& items, int i, int size) {
  while (true) {
    int child = 2 * i + 1;
    if (child >= size) return; // @line down-done
    if (child + 1 < size && items[child + 1] > items[child]) child++; // @line down-compare
    if (items[i] >= items[child]) return; // @line down-done
    std::swap(items[i], items[child]); // @line down-swap
    i = child;
  }
}

// Heap sort: build a max-heap in the vector, then swap the largest item to the end, round by round.
std::vector<int> heapSort(std::vector<int> items) {
  int n = static_cast<int>(items.size());
  // Build the max-heap in O(n): sift down every parent, last first.
  for (int i = (n - 2) / 2; i >= 0; i--) { // @line build-start
    siftDown(items, i, n); // @line build-node
  }
  int size = n;
  while (size > 1) {
    std::swap(items[0], items[size - 1]); // @line sort-swap
    size--; // @line sort-placed
    siftDown(items, 0, size); // @line sort-sift
  }
  return items; // @line sort-done
}
