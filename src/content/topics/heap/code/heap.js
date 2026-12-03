// A min-heap kept in an array. For a max-heap, flip each < and <=.
const parent = (i) => Math.floor((i - 1) / 2);

class MinHeap {
  constructor() {
    this.items = [];
  }

  insert(value) {
    this.items.push(value); // @line ins-append
    this.siftUp(this.items.length - 1);
  }

  siftUp(i) {
    const items = this.items;
    while (i > 0) {
      const p = parent(i); // @line up-compare
      if (items[p] <= items[i]) return; // @line up-done
      [items[i], items[p]] = [items[p], items[i]]; // @line up-swap
      i = p;
    }
  }

  extract() {
    if (this.items.length === 0) return null; // @line ext-empty
    const top = this.items[0]; // @line ext-root
    const last = this.items.pop(); // @line ext-move
    if (this.items.length > 0) {
      this.items[0] = last; // @line ext-move
      this.siftDown(0);
    }
    return top;
  }

  siftDown(i) {
    const items = this.items;
    while (true) {
      let child = 2 * i + 1;
      if (child >= items.length) return; // @line down-done
      if (child + 1 < items.length && items[child + 1] < items[child]) child++; // @line down-compare
      if (items[i] <= items[child]) return; // @line down-done
      [items[i], items[child]] = [items[child], items[i]]; // @line down-swap
      i = child;
    }
  }

  peek() {
    if (this.items.length === 0) return null; // @line peek-empty
    return this.items[0]; // @line peek-read
  }

  // Builds a heap from any array in O(n): sift down every parent, last first.
  static build(values) {
    const heap = new MinHeap();
    heap.items = [...values]; // @line build-start
    for (let i = parent(heap.items.length - 1); i >= 0; i--) {
      heap.siftDown(i); // @line build-node
    }
    return heap;
  }
}
