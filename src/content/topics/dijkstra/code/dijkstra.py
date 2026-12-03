import heapq
from math import inf

# adj[v] lists (next, weight) pairs. Weights must not be negative.


def dijkstra(adj, start, target=None):
    dist = {start: 0}  # a missing vertex is inf
    via = {}
    settled = set()
    pq = [(0, start)]  # @line dij-start
    while pq:
        d, v = heapq.heappop(pq)  # @line dij-pop
        if v in settled:
            continue  # an old entry  # @line dij-stale
        settled.add(v)  # @line dij-pop
        if v == target:
            break  # @line dij-found
        for nxt, weight in adj[v]:
            if nxt in settled:
                continue  # @line dij-settled
            offer = d + weight
            if offer >= dist.get(nxt, inf):
                continue  # @line dij-keep
            dist[nxt] = offer  # @line dij-relax
            via[nxt] = v  # @line dij-relax
            heapq.heappush(pq, (offer, nxt))  # @line dij-relax
    return dist, via


def cheapest_path(adj, start, target):
    dist, via = dijkstra(adj, start, target)
    if target not in dist:
        return None  # @line path-none
    path = [target]
    while path[0] in via:
        path.insert(0, via[path[0]])  # @line path-back
    return path
