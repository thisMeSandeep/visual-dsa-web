#include <map>
#include <set>
#include <vector>

// adj.at(v) lists v's neighbours in A-Z order. '\0' means no parent.
using AdjList = std::map<char, std::vector<char>>;

void dfs(const AdjList& adj, char v, std::set<char>& visited) {
  visited.insert(v); // @line dfs-visit
  for (char next : adj.at(v)) {
    if (visited.count(next)) continue; // @line dfs-skip
    dfs(adj, next, visited); // @line dfs-recurse
  }
  return; // back to the caller // @line dfs-return
}

std::set<char> dfsWithStack(const AdjList& adj, char start) {
  std::set<char> visited;
  std::vector<char> stack{start}; // @line iter-start
  while (!stack.empty()) {
    char v = stack.back();
    stack.pop_back();
    if (visited.count(v)) continue; // @line iter-skip
    visited.insert(v); // @line iter-visit
    const std::vector<char>& next = adj.at(v);
    for (auto it = next.rbegin(); it != next.rend(); ++it) {
      if (!visited.count(*it)) stack.push_back(*it); // @line iter-push
    }
  }
  return visited;
}

// Undirected: the edge back to the parent doesn't count.
bool visit(const AdjList& adj, bool directed, char v, char parent, std::set<char>& visited,
           std::set<char>& onPath) {
  visited.insert(v); // @line cycle-visit
  onPath.insert(v); // @line cycle-visit
  for (char next : adj.at(v)) {
    if (!directed && next == parent) continue; // @line cycle-parent
    if (onPath.count(next)) return true; // @line cycle-found
    if (!visited.count(next) && visit(adj, directed, next, v, visited, onPath)) {
      return true; // @line cycle-recurse
    }
  }
  onPath.erase(v); // @line cycle-done
  return false;
}

bool hasCycle(const AdjList& adj, bool directed) {
  std::set<char> visited, onPath;
  for (const auto& [v, _] : adj) {
    if (!visited.count(v) && visit(adj, directed, v, '\0', visited, onPath)) {
      return true; // @line cycle-start
    }
  }
  return false; // @line cycle-none
}

void fill(const AdjList& adj, char v, int count, std::map<char, int>& component) {
  for (char next : adj.at(v)) {
    if (component.count(next)) continue;
    component[next] = count; // @line comp-visit
    fill(adj, next, count, component);
  }
}

int countComponents(const AdjList& adj) {
  std::map<char, int> component;
  int count = 0;
  for (const auto& [v, _] : adj) {
    if (component.count(v)) continue;
    count += 1; // @line comp-start
    component[v] = count; // @line comp-start
    fill(adj, v, count, component);
  }
  return count; // @line comp-done
}
