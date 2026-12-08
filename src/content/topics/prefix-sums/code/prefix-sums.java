import java.util.HashMap;
import java.util.Map;

// Running totals once, then any range sum is one subtraction.
class PrefixSums {
    static int[] build(int[] a) {
        int[] prefix = new int[a.length + 1]; // @line build-start
        for (int i = 0; i < a.length; i++) {
            prefix[i + 1] = prefix[i] + a[i]; // @line build-add
        }
        return prefix; // @line build-done
    }

    // Indices l to r, both included. prefix comes from build(a).
    static int rangeSum(int[] prefix, int l, int r) { // @line range-start
        int high = prefix[r + 1], low = prefix[l]; // @line range-look
        return high - low; // @line range-answer
    }

    // How many subarrays add up to k. Numbers may be negative.
    static int countK(int[] a, int k) {
        Map<Integer, Integer> seen = new HashMap<>(Map.of(0, 1)); // @line sumk-start
        int total = 0, count = 0;
        for (int x : a) {
            total += x;
            count += seen.getOrDefault(total - k, 0); // @line sumk-look
            seen.merge(total, 1, Integer::sum); // @line sumk-store
        }
        return count; // @line sumk-done
    }
}
