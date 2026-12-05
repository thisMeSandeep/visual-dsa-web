import heapq

# Minimum spanning trees of an undirected weighted graph.
# graph[u] lists (v, weight) for each edge at u; edges lists (weight, u, v) once per edge.


def prim(graph, start):
    in_tree = {start}
    offer = [(w, start, v) for v, w in graph[start]]  # @line prim-start
    heapq.heapify(offer)
    tree, total = [], 0
    while offer and len(in_tree) < len(graph):
        w, u, v = heapq.heappop(offer)
        if v in in_tree: continue  # @line prim-skip
        in_tree.add(v)  # @line prim-take
        tree.append((u, v, w))
        total += w
        for x, wx in graph[v]:
            if x not in in_tree: heapq.heappush(offer, (wx, v, x))  # @line prim-offer
    return tree, total  # @line prim-done


def kruskal(vertices, edges):
    group = {v: v for v in vertices}  # each vertex in a group of its own
    size = {v: 1 for v in vertices}

    def find(v):
        while group[v] != v:
            v = group[v]
        return v

    tree, total = [], 0
    for w, u, v in sorted(edges):  # @line kru-sort
        if len(tree) == len(vertices) - 1: break
        a, b = find(u), find(v)
        if a == b: continue  # @line kru-skip
        if size[a] < size[b]: a, b = b, a
        group[b] = a  # @line kru-take
        size[a] += size[b]
        tree.append((u, v, w))
        total += w
    return tree, total  # @line kru-done
