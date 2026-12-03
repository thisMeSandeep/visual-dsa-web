import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;

// adj.get(v) lists v's neighbours in A-Z order.
// Stops early if it takes the target off the queue.
class Bfs {
    static Map<Character, Character> bfs(Map<Character, List<Character>> adj, char start,
            Character target) {
        Map<Character, Integer> dist = new HashMap<>();
        dist.put(start, 0); // @line bfs-start
        Map<Character, Character> parent = new HashMap<>();
        parent.put(start, null);
        ArrayDeque<Character> queue = new ArrayDeque<>();
        queue.add(start); // @line bfs-start
        while (!queue.isEmpty()) {
            char v = queue.poll(); // @line bfs-dequeue
            if (target != null && v == target) return parent; // @line bfs-found
            for (char next : adj.get(v)) {
                if (dist.containsKey(next)) continue; // @line bfs-skip
                dist.put(next, dist.get(v) + 1); // @line bfs-discover
                parent.put(next, v); // @line bfs-discover
                queue.add(next); // @line bfs-discover
            }
        }
        return parent;
    }

    static List<Character> shortestPath(Map<Character, List<Character>> adj, char start,
            char target) {
        Map<Character, Character> parent = bfs(adj, start, target);
        if (!parent.containsKey(target)) return null; // @line path-none
        LinkedList<Character> path = new LinkedList<>();
        for (Character v = target; v != null; v = parent.get(v)) {
            path.addFirst(v); // @line path-back
        }
        return path;
    }
}
