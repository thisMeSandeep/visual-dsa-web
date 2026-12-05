import java.util.*;

// Minimum spanning trees of an undirected weighted graph with vertices 0 to n - 1.
// graph.get(u) lists {v, weight} for each edge at u; edges lists {weight, u, v} once per edge.
class MinimumSpanningTree {
    static int prim(List<List<int[]>> graph, int start) {
        boolean[] inTree = new boolean[graph.size()];
        inTree[start] = true;
        int joined = 1, total = 0;
        PriorityQueue<int[]> offer = new PriorityQueue<>(Comparator.comparingInt(e -> e[0]));
        for (int[] e : graph.get(start)) offer.add(new int[] {e[1], start, e[0]}); // @line prim-start
        while (!offer.isEmpty() && joined < graph.size()) {
            int[] edge = offer.poll();
            int v = edge[2];
            if (inTree[v]) continue; // @line prim-skip
            inTree[v] = true; // @line prim-take
            joined++;
            total += edge[0];
            for (int[] e : graph.get(v)) {
                if (!inTree[e[0]]) offer.add(new int[] {e[1], v, e[0]}); // @line prim-offer
            }
        }
        return total; // @line prim-done
    }

    static int kruskal(int n, int[][] edges) {
        int[] group = new int[n], size = new int[n];
        for (int v = 0; v < n; v++) { group[v] = v; size[v] = 1; }
        int[][] sorted = edges.clone();
        Arrays.sort(sorted, Comparator.comparingInt(e -> e[0])); // @line kru-sort
        int taken = 0, total = 0;
        for (int[] e : sorted) {
            if (taken == n - 1) break;
            int a = find(group, e[1]), b = find(group, e[2]);
            if (a == b) continue; // @line kru-skip
            if (size[a] < size[b]) { int held = a; a = b; b = held; }
            group[b] = a; // @line kru-take
            size[a] += size[b];
            taken++;
            total += e[0];
        }
        return total; // @line kru-done
    }

    static int find(int[] group, int v) {
        while (group[v] != v) v = group[v];
        return v;
    }
}
