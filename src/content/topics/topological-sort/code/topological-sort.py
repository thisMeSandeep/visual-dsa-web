from collections import deque

# adj[v] lists the vertices v's edges lead to.
# Kahn's algorithm: returns an order, or None if there's a cycle.


def topo_sort(adj):
    indegree = {v: 0 for v in adj}
    for nexts in adj.values():
        for nxt in nexts:
            indegree[nxt] += 1  # @line topo-count
    queue = deque(v for v in adj if indegree[v] == 0)  # @line topo-start
    order = []
    while queue:
        v = queue.popleft()  # @line topo-take
        order.append(v)  # @line topo-take
        for nxt in adj[v]:
            indegree[nxt] -= 1  # remove the edge  # @line topo-drop
            if indegree[nxt] == 0:
                queue.append(nxt)  # @line topo-ready
    if len(order) < len(adj):
        return None  # a cycle  # @line topo-cycle
    return order  # @line topo-done
