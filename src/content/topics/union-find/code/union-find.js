// Union-find: items in groups. parent[x] points up, and a leader points at itself.
class UnionFind {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(0);
  }

  // The simple way up: follow the parents until one points at itself.
  leader(x) {
    while (this.parent[x] !== x) {
      x = this.parent[x]; // @line find-walk
    }
    return x; // @line find-root
  }

  // The same, then path compression: everything on the way points at the leader.
  find(x) {
    const top = this.leader(x);
    while (this.parent[x] !== top) {
      const up = this.parent[x];
      this.parent[x] = top; // @line find-compress
      x = up; // @line find-compress
    }
    return top;
  }

  // The simple join: b's leader goes under a's. Trees can grow tall.
  join(a, b) {
    [a, b] = [this.leader(a), this.leader(b)]; // @line union-leaders
    if (a === b) return false; // @line union-same
    this.parent[b] = a; // @line union-join
    return true;
  }

  // Union by rank: the lower rank goes under the higher, so trees stay short.
  union(a, b) {
    [a, b] = [this.find(a), this.find(b)]; // @line rank-leaders
    if (a === b) return false; // @line rank-same
    if (this.rank[a] < this.rank[b]) [a, b] = [b, a];
    this.parent[b] = a; // @line rank-join
    if (this.rank[a] === this.rank[b]) this.rank[a]++; // @line rank-grow
    return true;
  }
}

// Every edge that joins two groups leaves one fewer.
function countGroups(n, edges) {
  const sets = new UnionFind(n); // @line groups-start
  let groups = n; // @line groups-start
  for (const [a, b] of edges) {
    if (!sets.union(a, b)) continue; // @line groups-same
    groups--; // @line groups-join
  }
  return groups; // @line groups-done
}

// The first edge whose ends are in one group already closes a loop.
function extraEdge(n, edges) {
  const sets = new UnionFind(n); // @line extra-start
  for (const [a, b] of edges) {
    if (sets.union(a, b)) continue; // @line extra-join
    return [a, b]; // @line extra-found
  }
  return null; // @line extra-none
}
