// Union-find: items in groups. parent[x] points up, and a leader points at itself.
class UnionFind {
    private final int[] parent;
    private final int[] rank;

    UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
    }

    // The simple way up: follow the parents until one points at itself.
    int leader(int x) {
        while (parent[x] != x) {
            x = parent[x]; // @line find-walk
        }
        return x; // @line find-root
    }

    // The same, then path compression: everything on the way points at the leader.
    int find(int x) {
        int top = leader(x);
        while (parent[x] != top) {
            int up = parent[x];
            parent[x] = top; // @line find-compress
            x = up; // @line find-compress
        }
        return top;
    }

    // The simple join: b's leader goes under a's. Trees can grow tall.
    boolean join(int a, int b) {
        a = leader(a); // @line union-leaders
        b = leader(b); // @line union-leaders
        if (a == b) return false; // @line union-same
        parent[b] = a; // @line union-join
        return true;
    }

    // Union by rank: the lower rank goes under the higher, so trees stay short.
    boolean union(int a, int b) {
        a = find(a); // @line rank-leaders
        b = find(b); // @line rank-leaders
        if (a == b) return false; // @line rank-same
        if (rank[a] < rank[b]) {
            int lower = a;
            a = b;
            b = lower;
        }
        parent[b] = a; // @line rank-join
        if (rank[a] == rank[b]) rank[a]++; // @line rank-grow
        return true;
    }

    // Every edge that joins two groups leaves one fewer.
    static int countGroups(int n, int[][] edges) {
        UnionFind sets = new UnionFind(n); // @line groups-start
        int groups = n; // @line groups-start
        for (int[] edge : edges) {
            if (!sets.union(edge[0], edge[1])) continue; // @line groups-same
            groups--; // @line groups-join
        }
        return groups; // @line groups-done
    }

    // The first edge whose ends are in one group already closes a loop.
    static int[] extraEdge(int n, int[][] edges) {
        UnionFind sets = new UnionFind(n); // @line extra-start
        for (int[] edge : edges) {
            if (sets.union(edge[0], edge[1])) continue; // @line extra-join
            return edge; // @line extra-found
        }
        return null; // @line extra-none
    }
}
