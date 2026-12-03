// Vertices are named 'A', 'B', 'C'…
// Each edge is [a, b] (or [a, b, weight]): from a to b.

function buildList(vertices, edges, directed) {
  const adj = new Map(vertices.map((v) => [v, []])); // @line list-start
  for (const [a, b] of edges) {
    adj.get(a).push(b); // @line list-add
    if (!directed) adj.get(b).push(a); // @line list-add
  }
  return adj;
}

function buildMatrix(vertices, edges, directed) {
  const n = vertices.length;
  const index = new Map(vertices.map((v, i) => [v, i]));
  const matrix = Array.from({ length: n }, () => new Array(n).fill(0)); // @line matrix-start
  for (const [a, b, weight = 1] of edges) {
    matrix[index.get(a)][index.get(b)] = weight; // @line matrix-set
    if (!directed) matrix[index.get(b)][index.get(a)] = weight; // @line matrix-set
  }
  return matrix;
}

function neighbours(adj, v) {
  return adj.get(v); // @line neighbours
}

function degree(adj, v) {
  return adj.get(v).length; // @line degree
}
