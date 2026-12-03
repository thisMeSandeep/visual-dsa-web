import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;
import java.util.Set;

// adj.get(v) lists v's edges. Weights must not be negative.
record Edge(char to, int weight) {}
record Entry(int dist, char vertex) {}

class Dijkstra {
    static Map<Character, Integer> dist = new HashMap<>(); // a missing vertex is ∞
    static Map<Character, Character> via = new HashMap<>();

    static void run(Map<Character, List<Edge>> adj, char start, Character target) {
        dist.clear();
        via.clear();
        dist.put(start, 0);
        Set<Character> settled = new HashSet<>();
        PriorityQueue<Entry> pq = new PriorityQueue<>((a, b) -> a.dist() - b.dist());
        pq.add(new Entry(0, start)); // @line dij-start
        while (!pq.isEmpty()) {
            Entry e = pq.poll(); // @line dij-pop
            char v = e.vertex();
            if (settled.contains(v)) continue; // an old entry // @line dij-stale
            settled.add(v); // @line dij-pop
            if (target != null && v == target) return; // @line dij-found
            for (Edge edge : adj.get(v)) {
                if (settled.contains(edge.to())) continue; // @line dij-settled
                int offer = e.dist() + edge.weight();
                Integer best = dist.get(edge.to());
                if (best != null && offer >= best) continue; // @line dij-keep
                dist.put(edge.to(), offer); // @line dij-relax
                via.put(edge.to(), v); // @line dij-relax
                pq.add(new Entry(offer, edge.to())); // @line dij-relax
            }
        }
    }

    static List<Character> cheapestPath(Map<Character, List<Edge>> adj, char start, char target) {
        run(adj, start, target);
        if (!dist.containsKey(target)) return null; // @line path-none
        LinkedList<Character> path = new LinkedList<>();
        path.add(target);
        while (via.containsKey(path.getFirst())) {
            path.addFirst(via.get(path.getFirst())); // @line path-back
        }
        return path;
    }
}
