// Minimum spanning trees of an undirected weighted graph.
// graph.get(u) lists [v, weight] for each edge at u; edges lists [weight, u, v] once per edge.
// MinHeap is a binary heap ordered by the first item of each entry.

function prim(graph, start) {
  const inTree = new Set([start]);
  const offer = new MinHeap(graph.get(start).map(([v, w]) => [w, start, v])); // @line prim-start
  const tree = [];
  let total = 0;
  while (offer.size > 0 && inTree.size < graph.size) {
    const [w, u, v] = offer.pop();
    if (inTree.has(v)) continue; // @line prim-skip
    inTree.add(v); // @line prim-take
    tree.push([u, v, w]);
    total += w;
    for (const [x, wx] of graph.get(v)) {
      if (!inTree.has(x)) offer.push([wx, v, x]); // @line prim-offer
    }
  }
  return { tree, total }; // @line prim-done
}

function kruskal(vertices, edges) {
  const group = new Map(vertices.map((v) => [v, v])); // each vertex in a group of its own
  const size = new Map(vertices.map((v) => [v, 1]));
  const find = (v) => {
    while (group.get(v) !== v) v = group.get(v);
    return v;
  };

  const tree = [];
  let total = 0;
  for (const [w, u, v] of [...edges].sort((a, b) => a[0] - b[0])) { // @line kru-sort
    if (tree.length === vertices.length - 1) break;
    let a = find(u);
    let b = find(v);
    if (a === b) continue; // @line kru-skip
    if (size.get(a) < size.get(b)) [a, b] = [b, a];
    group.set(b, a); // @line kru-take
    size.set(a, size.get(a) + size.get(b));
    tree.push([u, v, w]);
    total += w;
  }
  return { tree, total }; // @line kru-done
}
