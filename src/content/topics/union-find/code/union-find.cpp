// Union-find: items in groups. parent[x] points up, and a leader points at itself.
#include <numeric>
#include <utility>
#include <vector>
using namespace std;

class UnionFind {
    vector<int> parent, rank_;

public:
    explicit UnionFind(int n) : parent(n), rank_(n, 0) {
        iota(parent.begin(), parent.end(), 0);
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
    bool join(int a, int b) {
        a = leader(a); // @line union-leaders
        b = leader(b); // @line union-leaders
        if (a == b) return false; // @line union-same
        parent[b] = a; // @line union-join
        return true;
    }

    // Union by rank ("union" is a C++ keyword): the lower rank goes under the higher.
    bool unite(int a, int b) {
        a = find(a); // @line rank-leaders
        b = find(b); // @line rank-leaders
        if (a == b) return false; // @line rank-same
        if (rank_[a] < rank_[b]) swap(a, b);
        parent[b] = a; // @line rank-join
        if (rank_[a] == rank_[b]) rank_[a]++; // @line rank-grow
        return true;
    }
};

using Edge = pair<int, int>;

// Every edge that joins two groups leaves one fewer.
int countGroups(int n, const vector<Edge>& edges) {
    UnionFind sets(n); // @line groups-start
    int groups = n; // @line groups-start
    for (auto [a, b] : edges) {
        if (!sets.unite(a, b)) continue; // @line groups-same
        groups--; // @line groups-join
    }
    return groups; // @line groups-done
}

// The first edge whose ends are in one group already closes a loop, or {-1, -1}.
Edge extraEdge(int n, const vector<Edge>& edges) {
    UnionFind sets(n); // @line extra-start
    for (auto [a, b] : edges) {
        if (sets.unite(a, b)) continue; // @line extra-join
        return {a, b}; // @line extra-found
    }
    return {-1, -1}; // @line extra-none
}
