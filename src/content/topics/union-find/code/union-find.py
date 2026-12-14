# Union-find: items in groups. parent[x] points up, and a leader points at itself.


class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n

    # The simple way up: follow the parents until one points at itself.
    def leader(self, x):
        while self.parent[x] != x:
            x = self.parent[x]  # @line find-walk
        return x  # @line find-root

    # The same, then path compression: everything on the way points at the leader.
    def find(self, x):
        top = self.leader(x)
        while self.parent[x] != top:
            up = self.parent[x]
            self.parent[x] = top  # @line find-compress
            x = up  # @line find-compress
        return top

    # The simple join: b's leader goes under a's. Trees can grow tall.
    def join(self, a, b):
        a, b = self.leader(a), self.leader(b)  # @line union-leaders
        if a == b:
            return False  # @line union-same
        self.parent[b] = a  # @line union-join
        return True

    # Union by rank: the lower rank goes under the higher, so trees stay short.
    def union(self, a, b):
        a, b = self.find(a), self.find(b)  # @line rank-leaders
        if a == b:
            return False  # @line rank-same
        if self.rank[a] < self.rank[b]:
            a, b = b, a
        self.parent[b] = a  # @line rank-join
        if self.rank[a] == self.rank[b]:
            self.rank[a] += 1  # @line rank-grow
        return True


# Every edge that joins two groups leaves one fewer.
def count_groups(n, edges):
    sets, groups = UnionFind(n), n  # @line groups-start
    for a, b in edges:
        if not sets.union(a, b):
            continue  # @line groups-same
        groups -= 1  # @line groups-join
    return groups  # @line groups-done


# The first edge whose ends are in one group already closes a loop.
def extra_edge(n, edges):
    sets = UnionFind(n)  # @line extra-start
    for a, b in edges:
        if sets.union(a, b):
            continue  # @line extra-join
        return (a, b)  # @line extra-found
    return None  # @line extra-none
