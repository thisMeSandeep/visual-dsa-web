# Vertices are named 'A', 'B', 'C'...
# Each edge is (a, b) or (a, b, weight): from a to b.


def build_list(vertices, edges, directed):
    adj = {v: [] for v in vertices}  # @line list-start
    for a, b, *_ in edges:
        adj[a].append(b)  # @line list-add
        if not directed:
            adj[b].append(a)  # @line list-add
    return adj


def build_matrix(vertices, edges, directed):
    n = len(vertices)
    index = {v: i for i, v in enumerate(vertices)}
    matrix = [[0] * n for _ in range(n)]  # @line matrix-start
    for a, b, *rest in edges:
        weight = rest[0] if rest else 1
        matrix[index[a]][index[b]] = weight  # @line matrix-set
        if not directed:
            matrix[index[b]][index[a]] = weight  # @line matrix-set
    return matrix


def neighbours(adj, v):
    return adj[v]  # @line neighbours


def degree(adj, v):
    return len(adj[v])  # @line degree
