import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Vertices are named 'A', 'B', 'C'... An unweighted edge has weight 1.
record Edge(char from, char to, int weight) {}

class Graphs {
    static Map<Character, List<Character>> buildList(
            List<Character> vertices, List<Edge> edges, boolean directed) {
        Map<Character, List<Character>> adj = new HashMap<>();
        for (char v : vertices) adj.put(v, new ArrayList<>()); // @line list-start
        for (Edge e : edges) {
            adj.get(e.from()).add(e.to()); // @line list-add
            if (!directed) adj.get(e.to()).add(e.from()); // @line list-add
        }
        return adj;
    }

    static int[][] buildMatrix(List<Character> vertices, List<Edge> edges, boolean directed) {
        int n = vertices.size();
        // Java fills a new int array with 0s.
        int[][] matrix = new int[n][n]; // @line matrix-start
        for (Edge e : edges) {
            int a = vertices.indexOf(e.from()), b = vertices.indexOf(e.to());
            matrix[a][b] = e.weight(); // @line matrix-set
            if (!directed) matrix[b][a] = e.weight(); // @line matrix-set
        }
        return matrix;
    }

    static List<Character> neighbours(Map<Character, List<Character>> adj, char v) {
        return adj.get(v); // @line neighbours
    }

    static int degree(Map<Character, List<Character>> adj, char v) {
        return adj.get(v).size(); // @line degree
    }
}
