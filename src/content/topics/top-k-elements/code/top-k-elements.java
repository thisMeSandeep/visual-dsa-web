// Top k: a min-heap that never holds more than k. Its root is the one to beat.
import java.util.*;

class TopK {
    static PriorityQueue<Integer> kLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>(); // @line k-init
        for (int x : nums) {
            if (heap.size() < k) {
                heap.add(x); // @line k-push
            } else if (x > heap.peek()) { // @line k-compare
                heap.poll(); heap.add(x); // @line k-replace
            }
        }
        return heap; // @line k-done
    }

    static Integer kthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = kLargest(nums, k);
        return heap.size() == k ? heap.peek() : null; // @line k-kth
    }

    static List<Integer> kMostFrequent(int[] nums, int k) {
        Map<Integer, Integer> counts = new HashMap<>(); // @line f-init
        for (int x : nums) {
            counts.merge(x, 1, Integer::sum); // @line f-count
        }
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[1] - b[1]); // @line f-heap
        for (var entry : counts.entrySet()) {
            int x = entry.getKey(), c = entry.getValue();
            if (heap.size() < k) {
                heap.add(new int[] {x, c}); // @line f-push
            } else if (c > heap.peek()[1]) { // @line f-compare
                heap.poll(); heap.add(new int[] {x, c}); // @line f-replace
            }
        }
        List<Integer> out = new ArrayList<>();
        for (int[] pair : heap) out.add(pair[0]); // @line f-done
        return out;
    }

    static List<Integer> mergeKSorted(int[][] lists) {
        // {value, list, index}, smallest value first
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]); // @line m-init
        for (int i = 0; i < lists.length; i++) {
            if (lists[i].length > 0) heap.add(new int[] {lists[i][0], i, 0}); // @line m-push
        }
        List<Integer> out = new ArrayList<>();
        while (!heap.isEmpty()) {
            int[] top = heap.peek();
            out.add(top[0]); // @line m-take
            int i = top[1], j = top[2];
            if (j + 1 < lists[i].length) {
                heap.poll(); heap.add(new int[] {lists[i][j + 1], i, j + 1}); // @line m-next
            } else {
                heap.poll(); // @line m-pop
            }
        }
        return out; // @line m-done
    }
}
