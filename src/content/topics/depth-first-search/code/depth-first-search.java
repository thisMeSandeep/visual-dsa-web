import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

// adj.get(v) lists v's neighbours in A-Z order (a TreeMap keeps the vertices A-Z too).
class Dfs {
    static void dfs(Map<Character, List<Character>> adj, char v, Set<Character> visited) {
        visited.add(v); // @line dfs-visit
        for (char next : adj.get(v)) {
            if (visited.contains(next)) continue; // @line dfs-skip
            dfs(adj, next, visited); // @line dfs-recurse
        }
        return; // back to the caller // @line dfs-return
    }

    static Set<Character> dfsWithStack(Map<Character, List<Character>> adj, char start) {
        Set<Character> visited = new HashSet<>();
        ArrayDeque<Character> stack = new ArrayDeque<>();
        stack.push(start); // @line iter-start
        while (!stack.isEmpty()) {
            char v = stack.pop();
            if (visited.contains(v)) continue; // @line iter-skip
            visited.add(v); // @line iter-visit
            List<Character> next = adj.get(v);
            for (int i = next.size() - 1; i >= 0; i--) {
                if (!visited.contains(next.get(i))) stack.push(next.get(i)); // @line iter-push
            }
        }
        return visited;
    }

    // Undirected: the edge back to the parent doesn't count.
    static boolean hasCycle(Map<Character, List<Character>> adj, boolean directed) {
        Set<Character> visited = new HashSet<>(), onPath = new HashSet<>();
        for (char v : adj.keySet()) {
            if (!visited.contains(v) && visit(adj, directed, v, null, visited, onPath)) {
                return true; // @line cycle-start
            }
        }
        return false; // @line cycle-none
    }

    static boolean visit(Map<Character, List<Character>> adj, boolean directed, char v,
            Character parent, Set<Character> visited, Set<Character> onPath) {
        visited.add(v); // @line cycle-visit
        onPath.add(v); // @line cycle-visit
        for (char next : adj.get(v)) {
            if (!directed && parent != null && next == parent) continue; // @line cycle-parent
            if (onPath.contains(next)) return true; // @line cycle-found
            if (!visited.contains(next) && visit(adj, directed, next, v, visited, onPath)) {
                return true; // @line cycle-recurse
            }
        }
        onPath.remove(v); // @line cycle-done
        return false;
    }

    static int countComponents(Map<Character, List<Character>> adj) {
        Map<Character, Integer> component = new HashMap<>();
        int count = 0;
        for (char v : adj.keySet()) {
            if (component.containsKey(v)) continue;
            count += 1; // @line comp-start
            component.put(v, count); // @line comp-start
            fill(adj, v, count, component);
        }
        return count; // @line comp-done
    }

    static void fill(Map<Character, List<Character>> adj, char v, int count,
            Map<Character, Integer> component) {
        for (char next : adj.get(v)) {
            if (component.containsKey(next)) continue;
            component.put(next, count); // @line comp-visit
            fill(adj, next, count, component);
        }
    }
}
