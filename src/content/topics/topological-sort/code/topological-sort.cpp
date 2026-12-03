#include <map>
#include <optional>
#include <queue>
#include <vector>

// adj.at(v) lists the vertices v's edges lead to.
// Kahn's algorithm: returns an order, or nothing if there's a cycle.
using AdjList = std::map<char, std::vector<char>>;

std::optional<std::vector<char>> topoSort(const AdjList& adj) {
  std::map<char, int> indegree;
  for (const auto& [v, _] : adj) indegree[v] = 0;
  for (const auto& [v, nexts] : adj) {
    for (char next : nexts) {
      indegree[next] += 1; // @line topo-count
    }
  }
  std::queue<char> queue;
  for (const auto& [v, count] : indegree) {
    if (count == 0) queue.push(v); // @line topo-start
  }
  std::vector<char> order;
  while (!queue.empty()) {
    char v = queue.front(); // @line topo-take
    queue.pop();
    order.push_back(v); // @line topo-take
    for (char next : adj.at(v)) {
      indegree[next] -= 1; // remove the edge // @line topo-drop
      if (indegree[next] == 0) queue.push(next); // @line topo-ready
    }
  }
  if (order.size() < adj.size()) return std::nullopt; // a cycle // @line topo-cycle
  return order; // @line topo-done
}
