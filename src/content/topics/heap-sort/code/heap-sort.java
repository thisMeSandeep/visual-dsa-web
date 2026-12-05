// Heap sort: build a max-heap in the array, then swap the largest item to the end, round by round.
class HeapSort {
    static int[] heapSort(int[] items) {
        int n = items.length;
        // Build the max-heap in O(n): sift down every parent, last first.
        for (int i = (n - 2) / 2; i >= 0; i--) { // @line build-start
            siftDown(items, i, n); // @line build-node
        }
        int size = n;
        while (size > 1) {
            swap(items, 0, size - 1); // @line sort-swap
            size--; // @line sort-placed
            siftDown(items, 0, size); // @line sort-sift
        }
        return items; // @line sort-done
    }

    // Moves items[i] down while a child is larger. Only items[0..size) are the heap.
    static void siftDown(int[] items, int i, int size) {
        while (true) {
            int child = 2 * i + 1;
            if (child >= size) return; // @line down-done
            if (child + 1 < size && items[child + 1] > items[child]) child++; // @line down-compare
            if (items[i] >= items[child]) return; // @line down-done
            swap(items, i, child); // @line down-swap
            i = child;
        }
    }

    private static void swap(int[] items, int i, int j) {
        int held = items[i];
        items[i] = items[j];
        items[j] = held;
    }
}
