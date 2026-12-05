#include <algorithm>
#include <functional>
#include <queue>
#include <tuple>
#include <utility>
#include <vector>

// Minimum spanning trees of an undirected weighted graph with vertices 0 to n - 1.
// graph[u] lists {v, weight} for each edge at u; edges lists {weight, u, v} once per edge.
using Edge = std::tuple<int, int, int>;

int prim(const std::vector<std::vector<std::pair<int, int>>>& graph, int start) {
  int n = static_cast<int>(graph.size());
  std::vector<bool> inTree(n, false);
  inTree[start] = true;
  int joined = 1, total = 0;
  std::priority_queue<Edge, std::vector<Edge>, std::greater<Edge>> offer;
  for (auto [v, w] : graph[start]) offer.push({w, start, v}); // @line prim-start
  while (!offer.empty() && joined < n) {
    auto [w, u, v] = offer.top();
    offer.pop();
    if (inTree[v]) continue; // @line prim-skip
    inTree[v] = true; // @line prim-take
    joined++;
    total += w;
    for (auto [x, wx] : graph[v]) {
      if (!inTree[x]) offer.push({wx, v, x}); // @line prim-offer
    }
  }
  return total; // @line prim-done
}

int find(std::vector<int>& group, int v) {
  while (group[v] != v) v = group[v];
  return v;
}

int kruskal(int n, std::vector<Edge> edges) {
  std::vector<int> group(n), size(n, 1);
  for (int v = 0; v < n; v++) group[v] = v;
  std::sort(edges.begin(), edges.end()); // @line kru-sort
  int taken = 0, total = 0;
  for (auto [w, u, v] : edges) {
    if (taken == n - 1) break;
    int a = find(group, u), b = find(group, v);
    if (a == b) continue; // @line kru-skip
    if (size[a] < size[b]) std::swap(a, b);
    group[b] = a; // @line kru-take
    size[a] += size[b];
    taken++;
    total += w;
  }
  return total; // @line kru-done
}
