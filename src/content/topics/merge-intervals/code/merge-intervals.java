import java.util.*;

// Sort, then one pass, comparing each interval with what matters so far.
// An interval is a pair: {start, end}.
class MergeIntervals {
    // Sort by start. What matters: the last merged interval's end.
    static List<int[]> merge(int[][] intervals) {
        int[][] sorted = intervals.clone();
        Arrays.sort(sorted, Comparator.comparingInt(i -> i[0])); // @line merge-sort
        List<int[]> merged = new ArrayList<>();
        for (int[] next : sorted) {
            int[] last = merged.isEmpty() ? null : merged.get(merged.size() - 1);
            if (last != null && next[0] <= last[1]) { // @line merge-check
                last[1] = Math.max(last[1], next[1]); // @line merge-grow
            } else {
                merged.add(next.clone()); // @line merge-add
            }
        }
        return merged; // @line merge-done
    }

    // Already sorted, no overlaps. What matters: the new interval.
    static List<int[]> insert(int[][] intervals, int start, int end) {
        List<int[]> result = new ArrayList<>(); // @line ins-start
        int i = 0, n = intervals.length;
        while (i < n && intervals[i][1] < start) {
            result.add(intervals[i++]); // @line ins-before
        }
        while (i < n && intervals[i][0] <= end) {
            start = Math.min(start, intervals[i][0]); // @line ins-absorb
            end = Math.max(end, intervals[i][1]); // @line ins-absorb
            i++;
        }
        result.add(new int[] {start, end}); // @line ins-place
        while (i < n) result.add(intervals[i++]); // @line ins-after
        return result; // @line ins-done
    }

    // Starts and ends sorted apart. What matters: rooms in use now.
    static int minRooms(int[][] intervals) {
        int[] starts = Arrays.stream(intervals).mapToInt(i -> i[0]).sorted().toArray(); // @line rooms-sort
        int[] ends = Arrays.stream(intervals).mapToInt(i -> i[1]).sorted().toArray(); // @line rooms-sort
        int rooms = 0, best = 0, ended = 0;
        for (int start : starts) {
            while (ends[ended] <= start) {
                rooms--; // @line rooms-free
                ended++;
            }
            rooms++; // @line rooms-start
            best = Math.max(best, rooms); // @line rooms-start
        }
        return best; // @line rooms-done
    }

    // Sort by end. What matters: when the last one kept ends.
    static int maxNonOverlapping(int[][] intervals) {
        int[][] sorted = intervals.clone();
        Arrays.sort(sorted, Comparator.comparingInt(i -> i[1])); // @line keep-sort
        int kept = 0, lastEnd = Integer.MIN_VALUE;
        for (int[] next : sorted) {
            if (next[0] < lastEnd) continue; // @line keep-skip
            kept++; // @line keep-take
            lastEnd = next[1]; // @line keep-take
        }
        return kept; // @line keep-done
    }
}
