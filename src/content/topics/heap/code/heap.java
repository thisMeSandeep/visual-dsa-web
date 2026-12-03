import java.util.ArrayList;
import java.util.List;

// A min-heap kept in a list. For a max-heap, flip each < and <=.
class MinHeap {
    final List<Integer> items = new ArrayList<>();

    static int parent(int i) {
        return (i - 1) / 2;
    }

    void insert(int value) {
        items.add(value); // @line ins-append
        siftUp(items.size() - 1);
    }

    void siftUp(int i) {
        while (i > 0) {
            int p = parent(i); // @line up-compare
            if (items.get(p) <= items.get(i)) return; // @line up-done
            swap(i, p); // @line up-swap
            i = p;
        }
    }

    Integer extract() {
        if (items.isEmpty()) return null; // @line ext-empty
        int top = items.get(0); // @line ext-root
        int last = items.remove(items.size() - 1); // @line ext-move
        if (!items.isEmpty()) {
            items.set(0, last); // @line ext-move
            siftDown(0);
        }
        return top;
    }

    void siftDown(int i) {
        while (true) {
            int child = 2 * i + 1;
            if (child >= items.size()) return; // @line down-done
            if (child + 1 < items.size() && items.get(child + 1) < items.get(child)) child++; // @line down-compare
            if (items.get(i) <= items.get(child)) return; // @line down-done
            swap(i, child); // @line down-swap
            i = child;
        }
    }

    Integer peek() {
        if (items.isEmpty()) return null; // @line peek-empty
        return items.get(0); // @line peek-read
    }

    // Builds a heap from any array in O(n): sift down every parent, last first.
    static MinHeap build(int[] values) {
        MinHeap heap = new MinHeap();
        for (int value : values) heap.items.add(value); // @line build-start
        for (int i = parent(heap.items.size() - 1); i >= 0; i--) {
            heap.siftDown(i); // @line build-node
        }
        return heap;
    }

    private void swap(int i, int j) {
        int held = items.get(i);
        items.set(i, items.get(j));
        items.set(j, held);
    }
}
