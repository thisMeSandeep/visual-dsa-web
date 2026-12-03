from collections import deque

# adj[v] lists v's neighbours in A-Z order.
# Stops early if it takes the target off the queue.


def bfs(adj, start, target=None):
    dist = {start: 0}  # seen, with distances  # @line bfs-start
    parent = {start: None}
    queue = deque([start])  # @line bfs-start
    while queue:
        v = queue.popleft()  # @line bfs-dequeue
        if v == target:
            return parent  # @line bfs-found
        for nxt in adj[v]:
            if nxt in dist:
                continue  # @line bfs-skip
            dist[nxt] = dist[v] + 1  # @line bfs-discover
            parent[nxt] = v  # @line bfs-discover
            queue.append(nxt)  # @line bfs-discover
    return parent


def shortest_path(adj, start, target):
    parent = bfs(adj, start, target)
    if target not in parent:
        return None  # @line path-none
    path = []
    v = target
    while v is not None:
        path.insert(0, v)  # @line path-back
        v = parent[v]
    return path
