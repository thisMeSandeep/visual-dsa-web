import java.util.*;

// Backtracking: choose, explore, undo. One path grows and shrinks as the search goes.
class Backtracking {
    // Every subset. Only items after the last one can come next, so none is made twice.
    static <T> List<List<T>> subsets(List<T> items) {
        List<List<T>> answers = new ArrayList<>();
        subsetsFrom(items, 0, new ArrayList<>(), answers);
        return answers; // @line sub-done
    }

    static <T> void subsetsFrom(List<T> items, int from, List<T> path, List<List<T>> answers) {
        answers.add(new ArrayList<>(path)); // @line sub-save
        for (int i = from; i < items.size(); i++) {
            path.add(items.get(i)); // @line sub-choose
            subsetsFrom(items, i + 1, path, answers); // @line sub-explore
            path.remove(path.size() - 1); // @line sub-undo
        }
    }

    // Every order. Any item not in the path can come next; a full path is an answer.
    static <T> List<List<T>> permutations(List<T> items) {
        List<List<T>> answers = new ArrayList<>(); // @line perm-start
        ordersFrom(items, new ArrayList<>(), answers);
        return answers; // @line perm-done
    }

    static <T> void ordersFrom(List<T> items, List<T> path, List<List<T>> answers) {
        if (path.size() == items.size()) {
            answers.add(new ArrayList<>(path)); // @line perm-save
            return;
        }
        for (T item : items) {
            if (path.contains(item)) continue;
            path.add(item); // @line perm-choose
            ordersFrom(items, path, answers);
            path.remove(path.size() - 1); // @line perm-undo
        }
    }

    // Numbers that add up to target, each used once. Too big a number ends the loop.
    static List<List<Integer>> combinationSum(int[] numbers, int target) {
        int[] sorted = numbers.clone(); // @line sum-start
        Arrays.sort(sorted); // @line sum-start
        List<List<Integer>> answers = new ArrayList<>(); // @line sum-start
        sumsFrom(sorted, 0, target, new ArrayList<>(), answers);
        return answers; // @line sum-done
    }

    static void sumsFrom(int[] sorted, int from, int left, List<Integer> path, List<List<Integer>> answers) {
        if (left == 0) {
            answers.add(new ArrayList<>(path)); // @line sum-save
            return;
        }
        for (int i = from; i < sorted.length; i++) {
            if (sorted[i] > left) break; // @line sum-cut
            path.add(sorted[i]); // @line sum-choose
            sumsFrom(sorted, i + 1, left - sorted[i], path, answers);
            path.remove(path.size() - 1); // @line sum-undo
        }
    }

    // One queen per row, none attacking another. Stops at the first answer.
    static int[] placeQueens(int n) {
        int[] queens = new int[n]; // the column of the queen in each row // @line queen-start
        return explore(queens, 0) ? queens : null;
    }

    static boolean explore(int[] queens, int row) {
        if (row == queens.length) return true; // @line queen-done
        for (int col = 0; col < queens.length; col++) {
            if (!isSafe(queens, row, col)) continue; // @line queen-safe
            queens[row] = col; // @line queen-place
            if (explore(queens, row + 1)) return true;
            queens[row] = -1; // @line queen-undo
        }
        return false; // @line queen-none
    }

    static boolean isSafe(int[] queens, int row, int col) {
        for (int r = 0; r < row; r++) {
            if (queens[r] == col || Math.abs(queens[r] - col) == row - r) return false;
        }
        return true;
    }
}
