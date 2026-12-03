#include <optional>
#include <utility>
#include <vector>

// A min-heap kept in a vector. For a max-heap, flip each < and <=.
class MinHeap {
  std::vector<int> items;

  static int parent(int i) { return (i - 1) / 2; }

 public:
  void insert(int value) {
    items.push_back(value); // @line ins-append
    siftUp(static_cast<int>(items.size()) - 1);
  }

  void siftUp(int i) {
    while (i > 0) {
      int p = parent(i); // @line up-compare
      if (items[p] <= items[i]) return; // @line up-done
      std::swap(items[i], items[p]); // @line up-swap
      i = p;
    }
  }

  std::optional<int> extract() {
    if (items.empty()) return std::nullopt; // @line ext-empty
    int top = items[0]; // @line ext-root
    int last = items.back(); // @line ext-move
    items.pop_back(); // @line ext-move
    if (!items.empty()) {
      items[0] = last; // @line ext-move
      siftDown(0);
    }
    return top;
  }

  void siftDown(int i) {
    int n = static_cast<int>(items.size());
    while (true) {
      int child = 2 * i + 1;
      if (child >= n) return; // @line down-done
      if (child + 1 < n && items[child + 1] < items[child]) child++; // @line down-compare
      if (items[i] <= items[child]) return; // @line down-done
      std::swap(items[i], items[child]); // @line down-swap
      i = child;
    }
  }

  std::optional<int> peek() const {
    if (items.empty()) return std::nullopt; // @line peek-empty
    return items[0]; // @line peek-read
  }

  // Builds a heap from any array in O(n): sift down every parent, last first.
  static MinHeap build(const std::vector<int>& values) {
    MinHeap heap;
    heap.items = values; // @line build-start
    for (int i = parent(static_cast<int>(values.size()) - 1); i >= 0; i--) {
      heap.siftDown(i); // @line build-node
    }
    return heap;
  }
};
