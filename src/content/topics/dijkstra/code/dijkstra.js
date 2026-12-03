// adj.get(v) lists [next, weight] pairs. Weights must not be negative.
// MinHeap is a binary heap of [distance, vertex] pairs (see Heap & Priority Queue).

function dijkstra(adj, start, target) {
  const dist = new Map([[start, 0]]); // a missing vertex is ∞
  const via = new Map();
  const settled = new Set();
  const pq = new MinHeap([[0, start]]); // @line dij-start
  while (pq.size > 0) {
    const [d, v] = pq.pop(); // @line dij-pop
    if (settled.has(v)) continue; // an old entry // @line dij-stale
    settled.add(v); // @line dij-pop
    if (v === target) break; // @line dij-found
    for (const [next, weight] of adj.get(v)) {
      if (settled.has(next)) continue; // @line dij-settled
      const offer = d + weight;
      if (offer >= (dist.get(next) ?? Infinity)) continue; // @line dij-keep
      dist.set(next, offer); // @line dij-relax
      via.set(next, v); // @line dij-relax
      pq.push([offer, next]); // @line dij-relax
    }
  }
  return { dist, via };
}

function cheapestPath(adj, start, target) {
  const { dist, via } = dijkstra(adj, start, target);
  if (!dist.has(target)) return null; // @line path-none
  const path = [target];
  while (via.has(path[0])) {
    path.unshift(via.get(path[0])); // @line path-back
  }
  return path;
}
