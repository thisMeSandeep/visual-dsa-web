#include <map>
#include <vector>

// Vertices are named 'A', 'B', 'C'...
struct Edge {
  char from, to;
  int weight = 1;
};

using AdjList = std::map<char, std::vector<char>>;

AdjList buildList(const std::vector<char>& vertices, const std::vector<Edge>& edges,
                  bool directed) {
  AdjList adj;
  for (char v : vertices) adj[v] = {}; // @line list-start
  for (const Edge& e : edges) {
    adj[e.from].push_back(e.to); // @line list-add
    if (!directed) adj[e.to].push_back(e.from); // @line list-add
  }
  return adj;
}

std::vector<std::vector<int>> buildMatrix(const std::vector<char>& vertices,
                                          const std::vector<Edge>& edges, bool directed) {
  const int n = vertices.size();
  std::vector<std::vector<int>> matrix(n, std::vector<int>(n, 0)); // @line matrix-start
  for (const Edge& e : edges) {
    const int a = e.from - 'A', b = e.to - 'A';
    matrix[a][b] = e.weight; // @line matrix-set
    if (!directed) matrix[b][a] = e.weight; // @line matrix-set
  }
  return matrix;
}

const std::vector<char>& neighbours(const AdjList& adj, char v) {
  return adj.at(v); // @line neighbours
}

int degree(const AdjList& adj, char v) {
  return adj.at(v).size(); // @line degree
}
