#include <map>
#include <queue>
#include <vector>

// adj.at(v) lists v's neighbours in A-Z order.
// Stops early if it takes the target off the queue. '\0' means none.
using AdjList = std::map<char, std::vector<char>>;

std::map<char, char> bfs(const AdjList& adj, char start, char target = '\0') {
  std::map<char, int> dist{{start, 0}}; // @line bfs-start
  std::map<char, char> parent{{start, '\0'}};
  std::queue<char> queue;
  queue.push(start); // @line bfs-start
  while (!queue.empty()) {
    char v = queue.front(); // @line bfs-dequeue
    queue.pop(); // @line bfs-dequeue
    if (v == target) return parent; // @line bfs-found
    for (char next : adj.at(v)) {
      if (dist.count(next)) continue; // @line bfs-skip
      dist[next] = dist[v] + 1; // @line bfs-discover
      parent[next] = v; // @line bfs-discover
      queue.push(next); // @line bfs-discover
    }
  }
  return parent;
}

std::vector<char> shortestPath(const AdjList& adj, char start, char target) {
  std::map<char, char> parent = bfs(adj, start, target);
  if (!parent.count(target)) return {}; // @line path-none
  std::vector<char> path;
  for (char v = target; v != '\0'; v = parent[v]) {
    path.insert(path.begin(), v); // @line path-back
  }
  return path;
}
