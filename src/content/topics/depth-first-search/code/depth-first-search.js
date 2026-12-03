// adj.get(v) lists v's neighbours in A–Z order.

function dfs(adj, v, visited = new Set()) {
  visited.add(v); // @line dfs-visit
  for (const next of adj.get(v)) {
    if (visited.has(next)) continue; // @line dfs-skip
    dfs(adj, next, visited); // @line dfs-recurse
  }
  return visited; // back to the caller // @line dfs-return
}

function dfsWithStack(adj, start) {
  const visited = new Set();
  const stack = [start]; // @line iter-start
  while (stack.length > 0) {
    const v = stack.pop();
    if (visited.has(v)) continue; // @line iter-skip
    visited.add(v); // @line iter-visit
    for (const next of [...adj.get(v)].reverse()) {
      if (!visited.has(next)) stack.push(next); // @line iter-push
    }
  }
  return visited;
}

// Undirected: the edge back to the parent doesn't count.
function hasCycle(adj, directed) {
  const visited = new Set();
  const onPath = new Set();
  const visit = (v, parent) => {
    visited.add(v); // @line cycle-visit
    onPath.add(v); // @line cycle-visit
    for (const next of adj.get(v)) {
      if (!directed && next === parent) continue; // @line cycle-parent
      if (onPath.has(next)) return true; // @line cycle-found
      if (!visited.has(next) && visit(next, v)) return true; // @line cycle-recurse
    }
    onPath.delete(v); // @line cycle-done
    return false;
  };
  for (const v of adj.keys()) {
    if (!visited.has(v) && visit(v, null)) return true; // @line cycle-start
  }
  return false; // @line cycle-none
}

function countComponents(adj) {
  const component = new Map();
  let count = 0;
  const visit = (v) => {
    for (const next of adj.get(v)) {
      if (component.has(next)) continue;
      component.set(next, count); // @line comp-visit
      visit(next);
    }
  };
  for (const v of adj.keys()) {
    if (component.has(v)) continue;
    count += 1; // @line comp-start
    component.set(v, count); // @line comp-start
    visit(v);
  }
  return count; // @line comp-done
}
