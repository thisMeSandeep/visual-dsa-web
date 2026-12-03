// adj.get(v) lists v's neighbours in A–Z order.
// Stops early if it takes the target off the queue.

function bfs(adj, start, target) {
  const dist = new Map([[start, 0]]); // seen, with distances // @line bfs-start
  const parent = new Map([[start, null]]);
  const queue = [start]; // @line bfs-start
  while (queue.length > 0) {
    const v = queue.shift(); // @line bfs-dequeue
    if (v === target) return parent; // @line bfs-found
    for (const next of adj.get(v)) {
      if (dist.has(next)) continue; // @line bfs-skip
      dist.set(next, dist.get(v) + 1); // @line bfs-discover
      parent.set(next, v); // @line bfs-discover
      queue.push(next); // @line bfs-discover
    }
  }
  return parent;
}

function shortestPath(adj, start, target) {
  const parent = bfs(adj, start, target);
  if (!parent.has(target)) return null; // @line path-none
  const path = [];
  for (let v = target; v !== null; v = parent.get(v)) {
    path.unshift(v); // @line path-back
  }
  return path;
}
