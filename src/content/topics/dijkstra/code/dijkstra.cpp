#include <functional>
#include <map>
#include <queue>
#include <set>
#include <utility>
#include <vector>

// adj.at(v) lists (next, weight) pairs. Weights must not be negative.
// '\0' as the target means "no target": run to the end.
using AdjList = std::map<char, std::vector<std::pair<char, int>>>;
using Entry = std::pair<int, char>; // (distance, vertex)

void dijkstra(const AdjList& adj, char start, char target, std::map<char, int>& dist,
              std::map<char, char>& via) {
  dist[start] = 0; // a missing vertex is ∞
  std::set<char> settled;
  std::priority_queue<Entry, std::vector<Entry>, std::greater<Entry>> pq;
  pq.push({0, start}); // @line dij-start
  while (!pq.empty()) {
    auto [d, v] = pq.top(); // @line dij-pop
    pq.pop();
    if (settled.count(v)) continue; // an old entry // @line dij-stale
    settled.insert(v); // @line dij-pop
    if (v == target) return; // @line dij-found
    for (auto [next, weight] : adj.at(v)) {
      if (settled.count(next)) continue; // @line dij-settled
      int offer = d + weight;
      if (dist.count(next) && offer >= dist[next]) continue; // @line dij-keep
      dist[next] = offer; // @line dij-relax
      via[next] = v; // @line dij-relax
      pq.push({offer, next}); // @line dij-relax
    }
  }
}

std::vector<char> cheapestPath(const AdjList& adj, char start, char target) {
  std::map<char, int> dist;
  std::map<char, char> via;
  dijkstra(adj, start, target, dist, via);
  if (!dist.count(target)) return {}; // @line path-none
  std::vector<char> path{target};
  while (via.count(path.front())) {
    path.insert(path.begin(), via[path.front()]); // @line path-back
  }
  return path;
}
