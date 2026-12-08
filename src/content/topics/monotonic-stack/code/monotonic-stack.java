import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

// Items wait on a stack kept in order until the item that answers them arrives.
class MonotonicStack {
    // -1 means nothing bigger comes after it.
    static int[] nextGreater(int[] a) {
        int[] answer = new int[a.length]; Arrays.fill(answer, -1); // @line next-start
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < a.length; i++) {
            while (!stack.isEmpty() && a[stack.peek()] < a[i]) {
                answer[stack.pop()] = a[i]; // @line next-pop
            }
            stack.push(i); // @line next-push
        }
        return answer; // @line next-done
    }

    // 0 means no warmer day comes.
    static int[] daysUntilWarmer(int[] t) {
        int[] answer = new int[t.length]; // @line warm-start
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < t.length; i++) {
            while (!stack.isEmpty() && t[stack.peek()] < t[i]) {
                int j = stack.pop();
                answer[j] = i - j; // @line warm-pop
            }
            stack.push(i); // @line warm-push
        }
        return answer; // @line warm-done
    }

    static int largestRectangle(int[] h) {
        int best = 0; Deque<Integer> stack = new ArrayDeque<>(); // @line rect-start
        for (int i = 0; i <= h.length; i++) {
            int height = i < h.length ? h[i] : 0; // @line rect-end
            while (!stack.isEmpty() && h[stack.peek()] > height) {
                int top = h[stack.pop()];
                int left = stack.isEmpty() ? -1 : stack.peek();
                best = Math.max(best, top * (i - left - 1)); // @line rect-pop
            }
            stack.push(i); // @line rect-push
        }
        return best; // @line rect-done
    }
}
