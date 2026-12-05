// Dynamic programming: work out each smaller problem once, write it in a table, build up from there.
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class DynamicProgramming {
    // Climbing stairs, 1 or 2 at a time. Plain recursion: the same calls again and again.
    static long ways(int n) {
        if (n <= 1) return 1; // @line naive-base
        return ways(n - 1) + ways(n - 2); // @line naive-call
    }

    // Top down: the same recursion, with a memo of answers already worked out.
    static long waysMemo(int n, Map<Integer, Long> memo) {
        if (memo.containsKey(n)) return memo.get(n); // @line memo-hit
        if (n <= 1) { memo.put(n, 1L); return 1; } // @line memo-base
        long x = waysMemo(n - 1, memo), y = waysMemo(n - 2, memo); // @line memo-call
        memo.put(n, x + y); // @line memo-fill
        return memo.get(n);
    }

    // Bottom up: fill the table from the base cases.
    static long waysTable(int n) {
        long[] table = new long[Math.max(n + 1, 2)];
        table[0] = 1; table[1] = 1; // @line table-base
        for (int i = 2; i <= n; i++) {
            table[i] = table[i - 1] + table[i - 2]; // @line table-fill
        }
        return table[n]; // @line table-done
    }

    // 0/1 knapsack: best[i][c] is the best value from the first i items with capacity c.
    // weight[k] and value[k] describe item k; the answer is best[n][W].
    static int[][] knapsack(int[] weight, int[] value, int W) {
        int n = weight.length;
        int[][] best = new int[n + 1][W + 1]; // row 0 is all 0 // @line ks-start
        for (int i = 1; i <= n; i++) {
            int w = weight[i - 1], v = value[i - 1];
            for (int c = 0; c <= W; c++) {
                if (w > c) best[i][c] = best[i - 1][c]; // @line ks-heavy
                else best[i][c] = Math.max(best[i - 1][c], v + best[i - 1][c - w]); // @line ks-best
            }
        }
        return best; // @line ks-answer
    }

    // Reads the chosen items back from a filled table, last item first.
    static List<Integer> pickItems(int[] weight, int[][] best, int W) {
        List<Integer> taken = new ArrayList<>();
        int c = W;
        for (int i = weight.length; i >= 1; i--) {
            if (best[i][c] == best[i - 1][c]) continue; // @line ks-not
            taken.add(0, i - 1); c -= weight[i - 1]; // @line ks-took
        }
        return taken; // @line ks-picked
    }

    // Longest common subsequence: len[i][j] is the answer for a's first i and b's first j letters.
    static int[][] lcs(String a, String b) {
        int[][] len = new int[a.length() + 1][b.length() + 1]; // row and column 0 are all 0 // @line lcs-start
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) len[i][j] = len[i - 1][j - 1] + 1; // @line lcs-match
                else len[i][j] = Math.max(len[i - 1][j], len[i][j - 1]); // @line lcs-differ
            }
        }
        return len; // the answer is len[a.length()][b.length()] // @line lcs-answer
    }

    // Reads one longest common subsequence back from a filled table.
    static String readLcs(String a, String b, int[][] len) {
        int i = a.length(), j = b.length();
        StringBuilder word = new StringBuilder();
        while (i > 0 && j > 0) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) { word.insert(0, a.charAt(i - 1)); i--; j--; } // @line lcs-back-match
            else if (len[i - 1][j] >= len[i][j - 1]) i--; // @line lcs-back-move
            else j--; // @line lcs-back-move
        }
        return word.toString(); // @line lcs-word
    }
}
