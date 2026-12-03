// adj.get(v) lists the vertices v's edges lead to.
// Kahn's algorithm: returns an order, or null if there's a cycle.

function topoSort(adj) {
  const indegree = new Map([...adj.keys()].map((v) => [v, 0]));
  for (const nexts of adj.values()) {
    for (const next of nexts) {
      indegree.set(next, indegree.get(next) + 1); // @line topo-count
    }
  }
  const queue = [...adj.keys()].filter((v) => indegree.get(v) === 0); // @line topo-start
  const order = [];
  while (queue.length > 0) {
    const v = queue.shift(); // @line topo-take
    order.push(v); // @line topo-take
    for (const next of adj.get(v)) {
      indegree.set(next, indegree.get(next) - 1); // remove the edge // @line topo-drop
      if (indegree.get(next) === 0) queue.push(next); // @line topo-ready
    }
  }
  if (order.length < adj.size) return null; // a cycle // @line topo-cycle
  return order; // @line topo-done
}
