# adj[v] lists v's neighbours in A-Z order.


def dfs(adj, v, visited=None):
    if visited is None:
        visited = set()
    visited.add(v)  # @line dfs-visit
    for nxt in adj[v]:
        if nxt in visited:
            continue  # @line dfs-skip
        dfs(adj, nxt, visited)  # @line dfs-recurse
    return visited  # back to the caller  # @line dfs-return


def dfs_with_stack(adj, start):
    visited = set()
    stack = [start]  # @line iter-start
    while stack:
        v = stack.pop()
        if v in visited:
            continue  # @line iter-skip
        visited.add(v)  # @line iter-visit
        for nxt in reversed(adj[v]):
            if nxt not in visited:
                stack.append(nxt)  # @line iter-push
    return visited


# Undirected: the edge back to the parent doesn't count.
def has_cycle(adj, directed):
    visited, on_path = set(), set()

    def visit(v, parent):
        visited.add(v)  # @line cycle-visit
        on_path.add(v)  # @line cycle-visit
        for nxt in adj[v]:
            if not directed and nxt == parent:
                continue  # @line cycle-parent
            if nxt in on_path:
                return True  # @line cycle-found
            if nxt not in visited and visit(nxt, v):
                return True  # @line cycle-recurse
        on_path.remove(v)  # @line cycle-done
        return False

    for v in adj:
        if v not in visited and visit(v, None):
            return True  # @line cycle-start
    return False  # @line cycle-none


def count_components(adj):
    component = {}
    count = 0

    def visit(v):
        for nxt in adj[v]:
            if nxt in component:
                continue
            component[nxt] = count  # @line comp-visit
            visit(nxt)

    for v in adj:
        if v in component:
            continue
        count += 1  # @line comp-start
        component[v] = count  # @line comp-start
        visit(v)
    return count  # @line comp-done
