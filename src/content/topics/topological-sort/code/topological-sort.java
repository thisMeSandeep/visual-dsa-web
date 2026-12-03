import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// adj.get(v) lists the vertices v's edges lead to.
// Kahn's algorithm: returns an order, or null if there's a cycle.
class TopoSort {
    static List<Character> topoSort(Map<Character, List<Character>> adj) {
        Map<Character, Integer> indegree = new HashMap<>();
        for (char v : adj.keySet()) indegree.put(v, 0);
        for (List<Character> nexts : adj.values()) {
            for (char next : nexts) {
                indegree.merge(next, 1, Integer::sum); // @line topo-count
            }
        }
        ArrayDeque<Character> queue = new ArrayDeque<>();
        for (char v : adj.keySet()) {
            if (indegree.get(v) == 0) queue.add(v); // @line topo-start
        }
        List<Character> order = new ArrayList<>();
        while (!queue.isEmpty()) {
            char v = queue.poll(); // @line topo-take
            order.add(v); // @line topo-take
            for (char next : adj.get(v)) {
                indegree.merge(next, -1, Integer::sum); // remove the edge // @line topo-drop
                if (indegree.get(next) == 0) queue.add(next); // @line topo-ready
            }
        }
        if (order.size() < adj.size()) return null; // a cycle // @line topo-cycle
        return order; // @line topo-done
    }
}
